// Single entry point for the requests coming from Inven!RA. Each route only
// validates the request and forwards it to the right internal component.
// No business logic lives here.

const express = require("express");
const router = express.Router();

// Other Components
const configurationManager = require("../configurationManager");
const uiManager = require("../UI_Manager/uiManager");
const analyticsTracker = require("../analyticsTracker");

// Inven!RA's requests in Inven!RA's format go through the Adapter (Target:
// IInvenRA), which translates them to the internal components and back.
const { invenRAAdapter } = require("../InvenRAAdapter/invenRAAdapter");

const { baseUrl, withFullUrls } = require("./urlHelpers");

// Adapter error -> HTTP status ("not_deployed" is the only "not found").
function sendError(res, result) {
  const status = result.error === "not_deployed" ? 404 : 400;
  return res.status(status).json({ error: result.message });
}


// ---------------------------------------------------------------------------
// URLs and delegation for the proper components. (It was done for the 1st Week of Chapter 4)
// ---------------------------------------------------------------------------

router.get("/config", (req, res) => {
  res.type("html").send(uiManager.requestConfigUI());
});

router.get("/json-params", (req, res) => {
  res.json(configurationManager.getConfigParams());
});

router.get("/deploy", (req, res) => {
  const result = invenRAAdapter.deploy(req.query);
  if (!result.ok) return sendError(res, result);
  res.type("text/plain").send(`${baseUrl(req)}${result.path}`);
});

router.get("/analytics-list", (req, res) => {
  res.json(analyticsTracker.getAnalyticsSchema());
});

router.post("/analytics", (req, res) => {
  const result = invenRAAdapter.provideAnalytics(req.body);
  if (!result.ok) return sendError(res, result);
  res.json(withFullUrls(result.analytics, baseUrl(req)));
});



// ---------------------------------------------------------------------------
// Activity execution: Provide Activity and Student Telemetry.
// ---------------------------------------------------------------------------

router.post("/atividade/:activityID", (req, res) => {
  const result = invenRAAdapter.provideActivity(req.params.activityID, req.body || {});
  if (!result.ok) return sendError(res, result);
  res.type("text/plain").send(`${baseUrl(req)}${result.path}`);
});

router.get("/atividade/:activityID/aluno/:studentID", (req, res) => {
  const { activityID, studentID } = req.params;
  const html = uiManager.getActivityHTML(activityID, studentID);
  if (!html) {
    return res
      .status(404)
      .type("html")
      .send("<h1>Atividade não encontrada</h1><p>Aceda à atividade através da Inven!RA.</p>");
  }
  res.type("html").send(html);
});

router.post("/atividade/:activityID/aluno/:studentID/telemetria", (req, res) => {
  const { activityID, studentID } = req.params;
  const { metric, value } = req.body || {};

  const result = analyticsTracker.logStudentInteraction(activityID, studentID, metric, value);
  if (!result.ok) {
    const status = result.error === "no_session" ? 404 : 400;
    return res.status(status).json({ error: result.error });
  }
  res.status(204).end();
});



// ---------------------------------------------------------------------------
// Helpers (not part of the Inven!RA contract) - Just an example for the front end of the Web Service
// ---------------------------------------------------------------------------

// Activity registration file (ficheiro de registo) with this server's URLs.
router.get("/registo", (req, res) => {
  const base = baseUrl(req);
  res.json({
    name: "Metal Fabrication Exercises - Tratamento de Superfícies e Linhas de Orientação",
    config_url: `${base}/config`,
    json_params_url: `${base}/json-params`,
    user_url: `${base}/deploy`,
    analytics_url: `${base}/analytics`,
    analytics_list_url: `${base}/analytics-list`,
  });
});

// Home page -> UI Manager (template src/views/home.html)
router.get("/", (req, res) => {
  res.type("html").send(uiManager.getHomeHTML());
});

module.exports = router;
