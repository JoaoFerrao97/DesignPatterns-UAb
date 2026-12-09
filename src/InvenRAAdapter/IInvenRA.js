// Adapter - TARGET
//
// The interface the API Gateway (the CLIENT) expects for the requests that
// come from Inven!RA. Each method receives the request data exactly as
// Inven!RA sends it, and returns the result already in Inven!RA's format.
//
// Every method returns { ok: true, ... } or { ok: false, error, message },
// so the API Gateway only has to choose the HTTP status.

class IInvenRA {
  constructor() {
    if (new.target === IInvenRA) {
      throw new Error("IInvenRA is an interface and cannot be instantiated");
    }
  }

  // user_url: GET ?activityID=...  ->  { ok, path }
  deploy(query) {
    throw new Error("Not implemented: deploy");
  }

  // Provide activity: POST { activityID, "Inven!RAstdID", json_params }  ->  { ok, path }
  provideActivity(activityID, body) {
    throw new Error("Not implemented: provideActivity");
  }

  // analytics_url: POST { activityID }  ->  { ok, analytics: [{ inveniraStdID, quantAnalytics, qualAnalytics }] }
  provideAnalytics(body) {
    throw new Error("Not implemented: provideAnalytics");
  }
}

module.exports = IInvenRA;
