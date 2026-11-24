// UI Manager - Component
// Interfaces - IConfigParamsUI, IExercisesUI
//
// The component's public face: the API Gateway only calls the functions
// exported here. Each page is built in its own file of this folder:
//
//   configPage.js    Configuration Interface (config_url) -> RequestConfigUI()
//   activityPage.js  Exercises (Provide activity)          -> GetActivityHTML(activityID, Inven!RAstdID)
//   homePage.js      Home page (not part of Inven!RA)      -> GetHomeHTML()
//
// Shared tools: htmlHelpers.js (templates, escaping), labels.js (parameter
// names shown to people). Page layouts: views/*.html.

const { requestConfigUI } = require("./configPage");
const { getActivityHTML } = require("./activityPage");
const { getHomeHTML } = require("./homePage");

module.exports = { requestConfigUI, getActivityHTML, getHomeHTML };
