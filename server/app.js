const express = require("express");
const cors = require("cors");

const apiRoutes = require("./routes");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to VetWave Pharma API",
  });
});

// API Version 1
app.use("/api/v1", apiRoutes);

module.exports = app;

const errorMiddleware = require("./middleware/errorMiddleware");

// ...existing middleware and routes

app.use(errorMiddleware);