import express from "express";
import cors from "cors";
import decoyRoutes from "./routes/decoyRoutes.js";
import trapRoutes from "./routes/trapRoutes.js";
import telemetryRoutes from "./routes/telemetryRoutes.js";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  })
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "honeynetrix-mern" });
});

app.use("/api/decoys", decoyRoutes);
app.use("/api/trap", trapRoutes);
app.use("/api/telemetry", telemetryRoutes);

export default app;
