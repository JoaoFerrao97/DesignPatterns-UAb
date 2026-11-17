// API Gateway - Component
// Single entry point for the requests coming from Inven!RA. Each route only
// validates the request and forwards it to the right internal component.
// No business logic lives here.

const express = require("express");

const configurationManager = require("./configurationManager");
const uiManager = require("./uiManager");
const analyticsTracker = require("./analyticsTracker");
const deployManager = require("./deployManager");

const ACTIVITY_NAME =
  "Metal Fabrication Exercises - Tratamento de Superfícies e Linhas de Orientação";

function baseUrl(req) {
  return `${req.protocol}://${req.get("host")}`;
}

// Components return links to this server as paths ("/..."). Before replying
// to Inven!RA, turn every analytic of type "URL" that is a path into a full
// URL, using this server's address.
function withFullUrls(studentsAnalytics, base) {
  const fix = (list) =>
    list.map((a) =>
      a.type === "URL" && typeof a.value === "string" && a.value.startsWith("/")
        ? { ...a, value: `${base}${a.value}` }
        : a
    );
  return studentsAnalytics.map((s) => ({
    ...s,
    quantAnalytics: fix(s.quantAnalytics),
    qualAnalytics: fix(s.qualAnalytics),
  }));
}

// Components return links to this server as paths ("/..."). Before replying
// to Inven!RA, turn every analytic of type "URL" that is a path into a full
// URL, using this server's address.
function withFullUrls(studentsAnalytics, base) {
  const fix = (list) =>
    list.map((a) =>
      a.type === "URL" && typeof a.value === "string" && a.value.startsWith("/")
        ? { ...a, value: `${base}${a.value}` }
        : a
    );
  return studentsAnalytics.map((s) => ({
    ...s,
    quantAnalytics: fix(s.quantAnalytics),
    qualAnalytics: fix(s.qualAnalytics),
  }));
}

const router = express.Router();

// ---------------------------------------------------------------------------
// The five fixed URLs listed in the activity registration file.
// ---------------------------------------------------------------------------

router.get("/config", (req, res) => {
  res.type("html").send(uiManager.requestConfigUI());
});

router.get("/json-params", (req, res) => {
  res.json(configurationManager.getConfigParams());
});

router.get("/deploy", (req, res) => {
  const { activityID } = req.query;
  if (!activityID) {
    return res.status(400).json({ error: "Missing activityID query parameter" });
  }
  const path = deployManager.deployActivity(activityID);
  res.type("text/plain").send(`${baseUrl(req)}${path}`);
});

router.get("/analytics-list", (req, res) => {
  res.json(analyticsTracker.getAnalyticsSchema());
});

router.post("/analytics", (req, res) => {
  const activityID = req.body && req.body.activityID;
  if (!activityID) {
    return res.status(400).json({ error: "Missing activityID in request body" });
  }
  const analytics = analyticsTracker.getAnalytics(activityID);
  res.json(withFullUrls(analytics, baseUrl(req)));
});

// ---------------------------------------------------------------------------
// Helpers (not part of the Inven!RA contract)
// ---------------------------------------------------------------------------

// Activity registration file (ficheiro de registo) with this server's URLs.
router.get("/registo", (req, res) => {
  const base = baseUrl(req);
  res.json({
    name: ACTIVITY_NAME,
    config_url: `${base}/config`,
    json_params_url: `${base}/json-params`,
    user_url: `${base}/deploy`,
    analytics_url: `${base}/analytics`,
    analytics_list_url: `${base}/analytics-list`,
  });
});

router.get("/", (req, res) => {
  res.type("html").send(`<!doctype html>
<html lang="pt">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Activity Provider - Inven!RA</title>
</head>
<body>
<h1>Hello, it's João Ferrão!</h1>
<p>My Design Patterns project is hosted here :)</p>
<h2>Activity Provider - Inven!RA</h2>
<p>Ficheiro de registo da atividade: <a href="/registo">/registo</a></p>

<h3>Apenas para o professor - teste dos serviços</h3>
<p>Ligações para verificar cada serviço do Activity Provider. Não fazem parte da interface da Inven!RA.</p>
<ul>
  <li><a href="/config">/config</a> - página de configuração</li>
  <li><a href="/json-params">/json-params</a> - parâmetros de configuração</li>
  <li><a href="/deploy?activityID=teste123" rel="nofollow">/deploy?activityID=teste123</a> - deploy (cria uma instância de teste)</li>
  <li><a href="/analytics-list">/analytics-list</a> - lista de analytics</li>
  <li>POST /analytics com <code>{ "activityID": "teste123" }</code> - analytics (pedido POST, use o botão abaixo)</li>
</ul>

<p>
  <button id="testar-analytics" type="button">Testar POST /analytics</button>
</p>
<pre id="resultado-analytics" style="background:#f4f4f4;color:#111;padding:12px;overflow:auto;white-space:pre-wrap;display:none"></pre>

<script>
  // Sends the same POST that Inven!RA sends to analytics_url and shows the
  // status code and the JSON response on the page.
  document.getElementById("testar-analytics").addEventListener("click", async () => {
    const out = document.getElementById("resultado-analytics");
    out.style.display = "block";
    out.textContent = "A enviar pedido...";
    try {
      const res = await fetch("/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activityID: "teste123" }),
      });
      const data = await res.json();
      out.textContent = "HTTP " + res.status + " " + res.statusText + "\\n\\n" + JSON.stringify(data, null, 2);
    } catch (err) {
      out.textContent = "Erro: " + err.message;
    }
  });
</script>
</body>
</html>`);
});

module.exports = router;
