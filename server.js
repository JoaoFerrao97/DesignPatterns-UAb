const express = require("express");
const apiGateway = require("./src/ApiGatewayComponent/apiGateway");
const app = express();

// Render sits behind a proxy; this makes req.protocol report "https" there.
app.set("trust proxy", true);
app.use(express.json());

// Every external request goes through the API Gateway.
app.use("/", apiGateway);

// Render gives your app a port number through the PORT variable.
// On your own computer it falls back to 3000.
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
