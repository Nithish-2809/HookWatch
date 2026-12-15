import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import webhookEndpointRoutes from "./routes/webhookEndpoint.routes.js";

const app = express();

const PORT = process.env.PORT || 5000;


app.use(cors({
    origin: process.env.CLIENT_URL
}));

app.use(express.json({ limit: "1mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/endpoints", webhookEndpointRoutes);




























const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
    }
};

startServer();