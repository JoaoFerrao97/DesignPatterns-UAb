// URL helpers used by the API Gateway.
// Components return links to this server as PATHS ("/atividade/..."): they
// don't know the server's public address. Only the API Gateway, which handles
// HTTP, knows it (from the request) and turns paths into full URLs.

// Inven!RA runs on another server, so every link we give it must be a
// FULL URL, a path like "/atividade/teste1" would be useless to it. The components only build
// paths, because they don't know where the server is running. This function
// gets that missing part - the server's own address - from the request, so
// the same code gives the right URLs on Render
// ("https://designpatterns-uab.onrender.com") and locally
// ("http://localhost:3000") without any configuration.
// On Render it relies on app.set("trust proxy", true) to report "https".
function baseUrl(req) {
  return `${req.protocol}://${req.get("host")}`;
}

// Turns every analytic of type "URL" whose value is a path ("/...") into a
// full URL, before replying to Inven!RA. Other analytics are left unchanged.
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

module.exports = { baseUrl, withFullUrls };
