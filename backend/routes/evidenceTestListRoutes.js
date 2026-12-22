
import express from "express";
import prisma from "../prisma.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const reviewerSelect = {
    id: true,
    name: true,
    email: true
};

const evidenceSelect = {
    id: true,
    fileName: true,
    originalName: true,
    mimeType: true,
    fileSize: true,
    description: true,
    controlId: true,
    createdAt: true,
    control: {
        select: {
            id: true,
            controlNumber: true,
            title: true,
            domain: true,
            implementationStatus: true
        }
    }
};

const testSelect = {
    id: true,
    evidenceId: true,
    reviewerId: true,
    result: true,
    comments: true,
    auditId: true,
    testedAt: true,
    reviewer: {
        select: reviewerSelect
    }
};

// Get all evidence testing results
router.get("/tests", authMiddleware, async (req, res) => {
    try {
        const tests = await prisma.evidenceTest.findMany({
            select: {
                ...testSelect,
                evidence: {
                    select: evidenceSelect
                }
            },
            orderBy: {
                testedAt: "desc"
            }
        });

        res.json({
            success: true,
            total: tests.length,
            data: tests
        });

    } catch (error) {
        console.error("Evidence tests fetch error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch testing results"
        });
    }
});

// Get testing history for specific evidence
router.get("/:evidenceId/tests", authMiddleware, async (req, res) => {
    try {
        const { evidenceId } = req.params;

        const tests = await prisma.evidenceTest.findMany({
            where: {
                evidenceId
            },
            select: testSelect,
            orderBy: {
                testedAt: "desc"
            }
        });

        res.json({
            success: true,
            total: tests.length,
            data: tests
        });

    } catch (error) {
        console.error("Evidence testing history error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch evidence testing history"
        });
    }
});

export default router;
