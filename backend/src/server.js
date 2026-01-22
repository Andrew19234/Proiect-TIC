const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const { env } = require("./config/env");
const healthRoutes = require("./routes/health");
const { errorHandler } = require("./middlewares/errorHandler");

const app = express();

// Essentials
app.use(helmet());
app.use(cors({ origin: env.clientOrigin, credentials: true }));
app.use(express.json());

// Logging
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

// Routes
app.use("/api", healthRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ message: "Not Found", path: req.originalUrl });
});

// Errors
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`✅ API running on http://localhost:${env.port} (${env.nodeEnv})`);
});
