// Inven!RA Adapter
//
//   Client   API Gateway - receives Inven!RA's requests
//   Target   IInvenRA (IInvenRA.js) - the interface the API Gateway uses
//   Adaptee  the internal components: Deploy Manager, Instance Manager and
//            Analytics Tracker, whose interfaces use the INTERNAL format
//   Adapter  InvenRAAdapter (this file) - implements IInvenRA and translates
//
// Inven!RA and the Activity Provider describe the same things with different
// formats:
//
//   Inven!RA's format                         Internal format
//   -----------------                         ---------------
//   "Inven!RAstdID" / "inveniraStdID"   <->   studentID
//   json_params                         <->   config
//   quantAnalytics / qualAnalytics      <->   { studentID, metrics: { name: value } }
//     lists of { name, type, value }
//
// This is the ONLY file that knows Inven!RA's format. If Inven!RA changes it,
// or the activity is connected to another platform, only this adapter
// changes: the internal components stay the same.

const IInvenRA = require("./IInvenRA");

const deployManager = require("../deployManager");
const instanceManager = require("../instanceManager");
const analyticsTracker = require("../analyticsTracker");

const fail = (error, message) => ({ ok: false, error, message });

class InvenRAAdapter extends IInvenRA {
  // The adaptees are received by composition (object adapter).
  constructor({ deployManager, instanceManager, analyticsTracker }) {
    super();
    this.deployManager = deployManager;
    this.instanceManager = instanceManager;
    this.analyticsTracker = analyticsTracker;
  }

  // user_url: GET /deploy?activityID=...
  deploy(query) {
    const activityID = query && query.activityID;
    if (!activityID) {
      return fail("missing_activity_id", "Missing activityID query parameter");
    }
    return { ok: true, path: this.deployManager.deployActivity(String(activityID)) };
  }

  // Provide activity: POST /atividade/:activityID
  // { "activityID": "...", "Inven!RAstdID": "...", "json_params": { ... } }
  provideActivity(activityID, body = {}) {
    const studentID = body["Inven!RAstdID"];      // Inven!RA's name -> studentID
    const config = body.json_params ?? {};         // Inven!RA's name -> config

    if (!studentID) {
      return fail("missing_student_id", "Missing Inven!RAstdID in request body");
    }
    if (body.activityID && String(body.activityID) !== activityID) {
      return fail("activity_mismatch", "activityID in body does not match the URL");
    }
    if (typeof config !== "object" || Array.isArray(config)) {
      return fail("invalid_json_params", "json_params must be an object");
    }

    const path = this.instanceManager.initActivity(activityID, String(studentID), config);
    if (!path) {
      return fail("not_deployed", "Activity not deployed");
    }
    return { ok: true, path };
  }

  // analytics_url: POST /analytics { "activityID": "..." }
  provideAnalytics(body = {}) {
    const activityID = body.activityID;
    if (!activityID) {
      return fail("missing_activity_id", "Missing activityID in request body");
    }

    // Internal format: [{ studentID, metrics: { name: value } }]
    const results = this.analyticsTracker.getAnalytics(String(activityID));
    const schema = this.analyticsTracker.getAnalyticsSchema();

    // -> Inven!RA's format: [{ inveniraStdID, quantAnalytics, qualAnalytics }]
    const analytics = results.map(({ studentID, metrics }) => {
      const withValues = (list) =>
        list.map(({ name, type }) => ({ name, type, value: metrics[name] ?? null }));
      return {
        inveniraStdID: studentID,
        quantAnalytics: withValues(schema.quantAnalytics),
        qualAnalytics: withValues(schema.qualAnalytics),
      };
    });

    return { ok: true, analytics };
  }
}

// The instance used by the API Gateway, wired to the internal components.
const invenRAAdapter = new InvenRAAdapter({ deployManager, instanceManager, analyticsTracker });

module.exports = { InvenRAAdapter, invenRAAdapter };
