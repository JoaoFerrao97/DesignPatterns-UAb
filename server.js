const express = require("express");

const app = express();

// Render gives your app a port number through the PORT variable.
// On your own computer it falls back to 3000.
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("<h1>Hello, it's João Ferrão!</h1><p>My Design Patterns project is hosted here :)</p>");
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
