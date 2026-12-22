
import express from "express";
import prisma from "../prisma.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

// Create a new audit
router.post(
    "/",
    authMiddleware,
    roleMiddleware("ADMIN", "AUDITOR"),
    async (req, res) => {
        try {
            const { title, scope, startDate, endDate } = req.body;

            if (
                typeof title !== "string" ||
                !title.trim() ||
                title.trim().length > 200
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Audit title is required and must not exceed 200 characters"
                });
            }

            if (
                scope !== undefined &&
                scope !== null &&
                (typeof scope !== "string" || scope.length > 2000)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Audit scope must be text and cannot exceed 2000 characters"
                });
            }

            const auditorId = req.user.id;

            const parsedStartDate = startDate
                ? new Date(startDate)
                : null;

            const parsedEndDate = endDate
                ? new Date(endDate)
                : null;

            if (
                (parsedStartDate && isNaN(parsedStartDate.getTime())) ||
                (parsedEndDate && isNaN(parsedEndDate.getTime()))
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid audit date"
                });
            }

            if (
                parsedStartDate &&
                parsedEndDate &&
                parsedEndDate < parsedStartDate
            ) {
                return res.status(400).json({
                    success: false,
                    message: "End date cannot be earlier than start date"
                });
            }

            const audit = await prisma.$transaction(async (tx) => {
                const newAudit = await tx.audit.create({
                    data: {
                        title: title.trim(),
                        scope: scope?.trim() || null,
                        auditorId,
                        startDate: parsedStartDate,
                        endDate: parsedEndDate
                    }
                });

                await tx.auditLog.create({
                    data: {
                        action: "AUDIT_CREATED",
                        entityType: "Audit",
                        entityId: newAudit.id,
                        details: "New audit created",
                        userId: auditorId
                    }
                });

                return newAudit;
            });

            res.status(201).json({
                success: true,
                message: "Audit created successfully",
                data: audit
            });

        } catch (error) {
            console.error("Audit creation error:", error.message);

            res.status(500).json({
                success: false,
                message: "Unable to create audit"
            });
        }
    }
);

// Get all audits
router.get("/", authMiddleware, async (req, res) => {
    try {
        const audits = await prisma.audit.findMany({
            include: {
                auditor: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                _count: {
                    select: {
                        tests: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.json({
            success: true,
            total: audits.length,
            data: audits
        });

    } catch (error) {
        console.error("Audit fetch error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch audits"
        });
    }
});

export default router;
