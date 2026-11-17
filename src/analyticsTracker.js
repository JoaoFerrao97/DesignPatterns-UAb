// Analytics Tracker
// Declares which analytics the activity collects and returns their values
// for every student of an activity instance, in the format Inven!RA expects.
// It holds no data itself: everything is read from the Database (IDatabase).

const Database = require("./database");

function getAnalyticsSchema() {
  return Database.getInstance().queryAnalyticsSchema();
}

// analytics_url: turns the raw records { studentID, metrics } stored in the
// Database into Inven!RA's format, using the analytics schema for name/type.
// A metric with no recorded value is returned as null.
function getAnalytics(activityID) {
  const db = Database.getInstance();
  const schema = db.queryAnalyticsSchema();
  const records = db.getAnalyticsData(activityID);

  return records.map(({ studentID, metrics }) => {
    const withValues = (list) =>
      list.map(({ name, type }) => ({ name, type, value: metrics[name] ?? null }));

    return {
      inveniraStdID: studentID,
      quantAnalytics: withValues(schema.quantAnalytics),
      qualAnalytics: withValues(schema.qualAnalytics),
    };
  });
}

module.exports = { getAnalyticsSchema, getAnalytics };
