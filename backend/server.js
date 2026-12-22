
import express from "express";
import cors from "cors";
import "dotenv/config";
import prisma from "./prisma.js";

import controlRoutes from "./routes/controlRoutes.js";
import controlStatusRoutes from "./routes/controlStatusRoutes.js";
import evidenceRoutes from "./routes/evidenceRoutes.js";
import evidenceListRoutes from "./routes/evidenceListRoutes.js";
import evidenceTestRoutes from "./routes/evidenceTestRoutes.js";
import evidenceTestListRoutes from "./routes/evidenceTestListRoutes.js";
import auditRoutes from "./routes/auditRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import activityLogRoutes from "./routes/activityLogRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import protectedRoutes from "./routes/protectedRoutes.js";

const app = express();

// Restrict frontend access to the configured origin
app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173"
    })
);

app.use(express.json({ limit: "1mb" }));

// Authentication
app.use("/api/auth", authRoutes);

// Application APIs
app.use("/api/controls", controlRoutes);
app.use("/api/controls", controlStatusRoutes);

app.use("/api/evidence", evidenceRoutes);
app.use("/api/evidence", evidenceListRoutes);
app.use("/api/evidence", evidenceTestRoutes);
app.use("/api/evidence", evidenceTestListRoutes);

app.use("/api/audits", auditRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/activity-logs", activityLogRoutes);
app.use("/api/protected", protectedRoutes);

// API root
app.get("/", (req, res) => {
    res.json({
        message: "GRC & Evidence Testing System API is running!",
        status: "Success"
    });
});

// Database health check
app.get("/api/health/db", async (req, res) => {
    try {
        await prisma.$connect();

        res.json({
            message: "Database connection successful",
            status: "Success"
        });
    } catch (error) {
        console.error("Database health check failed");

        res.status(500).json({
            message: "Database connection unavailable",
            status: "Error"
        });
    }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`GRC Backend running on port ${PORT}`);
});
