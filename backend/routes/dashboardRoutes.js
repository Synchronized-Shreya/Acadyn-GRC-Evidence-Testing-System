
import express from "express";
import prisma from "../prisma.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Protected dashboard statistics
router.get("/", authMiddleware, async (req, res) => {
    try {
        const [
            totalControls,
            implementedControls,
            partiallyImplementedControls,
            notImplementedControls,
            notAssessedControls,
            totalEvidence,
            totalTests,
            passedTests,
            failedTests,
            needsReviewTests,
            totalAudits,
            plannedAudits,
            completedAudits
        ] = await Promise.all([
            prisma.control.count(),

            prisma.control.count({
                where: { implementationStatus: "IMPLEMENTED" }
            }),

            prisma.control.count({
                where: { implementationStatus: "PARTIALLY_IMPLEMENTED" }
            }),

            prisma.control.count({
                where: { implementationStatus: "NOT_IMPLEMENTED" }
            }),

            prisma.control.count({
                where: { implementationStatus: "NOT_ASSESSED" }
            }),

            prisma.evidence.count(),

            prisma.evidenceTest.count(),

            prisma.evidenceTest.count({
                where: { result: "PASS" }
            }),

            prisma.evidenceTest.count({
                where: { result: "FAIL" }
            }),

            prisma.evidenceTest.count({
                where: { result: "NEEDS_REVIEW" }
            }),

            prisma.audit.count(),

            prisma.audit.count({
                where: { status: "PLANNED" }
            }),

            prisma.audit.count({
                where: { status: "COMPLETED" }
            })
        ]);

        res.json({
            success: true,
            message: "Dashboard statistics fetched successfully",
            data: {
                controls: {
                    total: totalControls,
                    implemented: implementedControls,
                    partiallyImplemented: partiallyImplementedControls,
                    notImplemented: notImplementedControls,
                    notAssessed: notAssessedControls
                },
                evidence: {
                    total: totalEvidence
                },
                evidenceTesting: {
                    total: totalTests,
                    passed: passedTests,
                    failed: failedTests,
                    needsReview: needsReviewTests
                },
                audits: {
                    total: totalAudits,
                    planned: plannedAudits,
                    completed: completedAudits
                }
            }
        });

    } catch (error) {
        console.error("Dashboard error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch dashboard statistics"
        });
    }
});

export default router;
