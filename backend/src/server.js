const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const { env } = require("./config/env");
const healthRoutes = require("./routes/health");

const { errorHandler } = require("./middlewares/errorHandler");
const { requireAuth } = require("./middlewares/requireAuth");
const appointmentsRoutes = require("./routes/appointments");


const app = express();


app.use(helmet());
app.use(cors({ origin: env.clientOrigin, credentials: true }));
app.use(express.json());


app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));


app.use("/api", healthRoutes);

app.get("/api/me", requireAuth, (req, res) => {
  res.json({ uid: req.user.uid, email: req.user.email });
});


app.use("/api/appointments", requireAuth, appointmentsRoutes);
app.use("/api/cars", requireAuth, require("./routes/cars"));


app.use((req, res) => {
  res.status(404).json({ message: "Not Found", path: req.originalUrl });
});


app.use(errorHandler);

app.listen(env.port, () => {
  console.log(` API running on http://localhost:${env.port} (${env.nodeEnv})`);
});
