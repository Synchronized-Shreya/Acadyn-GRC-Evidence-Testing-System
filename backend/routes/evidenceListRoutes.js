
import express from "express";
import prisma from "../prisma.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const evidenceSelect = {
    id: true,
    fileName: true,
    originalName: true,
    mimeType: true,
    fileSize: true,
    description: true,
    controlId: true,
    uploadedById: true,
    createdAt: true,

    control: true,

    uploadedBy: {
        select: {
            id: true,
            name: true,
            email: true
        }
    }
};

// Get all evidence records
router.get("/", authMiddleware, async (req, res) => {
    try {
        const evidence = await prisma.evidence.findMany({
            select: evidenceSelect,
            orderBy: {
                createdAt: "desc"
            }
        });

        res.json({
            success: true,
            total: evidence.length,
            data: evidence
        });

    } catch (error) {
        console.error("Evidence fetch error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch evidence"
        });
    }
});

// Get evidence for a specific control
router.get("/control/:controlId", authMiddleware, async (req, res) => {
    try {
        const { controlId } = req.params;

        const evidence = await prisma.evidence.findMany({
            where: {
                controlId
            },
            select: evidenceSelect,
            orderBy: {
                createdAt: "desc"
            }
        });

        res.json({
            success: true,
            total: evidence.length,
            data: evidence
        });

    } catch (error) {
        console.error("Control evidence fetch error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch control evidence"
        });
    }
});

export default router;
