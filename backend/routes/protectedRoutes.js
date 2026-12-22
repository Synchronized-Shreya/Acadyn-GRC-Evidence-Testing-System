
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

// Accessible to all authenticated users
router.get("/profile", authMiddleware, (req, res) => {
    res.json({
        success: true,
        message: "Authenticated access granted",
        data: req.user
    });
});

// Accessible only to ADMIN
router.get(
    "/admin",
    authMiddleware,
    roleMiddleware("ADMIN"),
    (req, res) => {
        res.json({
            success: true,
            message: "Admin access granted",
            data: req.user
        });
    }
);

// Accessible to ADMIN and AUDITOR
router.get(
    "/audit",
    authMiddleware,
    roleMiddleware("ADMIN", "AUDITOR"),
    (req, res) => {
        res.json({
            success: true,
            message: "Audit access granted",
            data: req.user
        });
    }
);

export default router;
