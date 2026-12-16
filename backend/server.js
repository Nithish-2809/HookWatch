import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import webhookEndpointRoutes from "./routes/webhookEndpoint.routes.js";
import webhookRequestRoutes from "./routes/webhookRequest.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import { createServer } from "node:http";
import { Server } from "socket.io";

const app = express();

const server = createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
  },
});

app.set("io", io);

const PORT = process.env.PORT || 5000;

app.use("/hooks", webhookRequestRoutes);

app.use(
  cors({
    origin: process.env.CLIENT_URL,
  }),
);

app.use(express.json({ limit: "1mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/endpoints", webhookEndpointRoutes);

app.use("/api/dashboard", dashboardRoutes);

app.use((err, req, res, next) => {
  if (err.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request payload exceeds 1 MB",
    });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
  }
};

if (process.env.NODE_ENV !== "test") {
  startServer();
}

export default app;
