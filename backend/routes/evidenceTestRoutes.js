
import express from "express";
import prisma from "../prisma.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

const allowedResults = [
    "PASS",
    "FAIL",
    "NEEDS_REVIEW"
];

// Submit evidence test result
router.post(
    "/:evidenceId/test",
    authMiddleware,
    roleMiddleware("ADMIN", "AUDITOR"),
    async (req, res) => {
        try {
            const { evidenceId } = req.params;
            const { result, comments, auditId } = req.body;

            if (!allowedResults.includes(result)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid test result",
                    allowedResults
                });
            }

            if (
                comments !== undefined &&
                (typeof comments !== "string" || comments.length > 2000)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Comments must be text and cannot exceed 2000 characters"
                });
            }

            if (
                auditId !== undefined &&
                auditId !== null &&
                (typeof auditId !== "string" || !auditId.trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid audit ID"
                });
            }

            const evidence = await prisma.evidence.findUnique({
                where: { id: evidenceId },
                select: {
                    id: true,
                    originalName: true
                }
            });

            if (!evidence) {
                return res.status(404).json({
                    success: false,
                    message: "Evidence not found"
                });
            }

            if (auditId) {
                const audit = await prisma.audit.findUnique({
                    where: { id: auditId },
                    select: { id: true }
                });

                if (!audit) {
                    return res.status(404).json({
                        success: false,
                        message: "Audit not found"
                    });
                }
            }

            const reviewerId = req.user.id;

            const test = await prisma.$transaction(async (tx) => {
                const newTest = await tx.evidenceTest.create({
                    data: {
                        evidenceId,
                        reviewerId,
                        result,
                        comments: comments?.trim() || null,
                        auditId: auditId || null
                    }
                });

                await tx.auditLog.create({
                    data: {
                        action: "EVIDENCE_TESTED",
                        entityType: "EvidenceTest",
                        entityId: newTest.id,
                        details: `Evidence testing result: ${result}`,
                        userId: reviewerId
                    }
                });

                return newTest;
            });

            res.status(201).json({
                success: true,
                message: "Evidence test submitted successfully",
                data: test
            });

        } catch (error) {
            console.error("Evidence test error:", error.message);

            res.status(500).json({
                success: false,
                message: "Unable to submit evidence test"
            });
        }
    }
);

export default router;
