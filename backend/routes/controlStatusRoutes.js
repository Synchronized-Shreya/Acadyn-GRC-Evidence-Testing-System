
import express from "express";
import prisma from "../prisma.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

const allowedStatuses = [
    "NOT_ASSESSED",
    "IMPLEMENTED",
    "PARTIALLY_IMPLEMENTED",
    "NOT_IMPLEMENTED"
];

const controlSelect = {
    id: true,
    controlNumber: true,
    title: true,
    domain: true,
    implementationStatus: true
};

// Update compliance status of a control
router.patch(
    "/:id/status",
    authMiddleware,
    roleMiddleware("ADMIN", "AUDITOR"),
    async (req, res) => {
        try {
            const { id } = req.params;
            const { status } = req.body;

            if (!id || id.length > 200) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid control ID"
                });
            }

            if (
                typeof status !== "string" ||
                !allowedStatuses.includes(status)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid compliance status",
                    allowedStatuses
                });
            }

            const result = await prisma.$transaction(async (tx) => {
                const existingControl = await tx.control.findUnique({
                    where: { id },
                    select: controlSelect
                });

                if (!existingControl) {
                    return { notFound: true };
                }

                // Avoid creating unnecessary activity logs
                if (existingControl.implementationStatus === status) {
                    return {
                        updatedControl: existingControl,
                        changed: false
                    };
                }

                const updatedControl = await tx.control.update({
                    where: { id },
                    data: {
                        implementationStatus: status
                    },
                    select: controlSelect
                });

                await tx.auditLog.create({
                    data: {
                        action: "CONTROL_STATUS_UPDATED",
                        entityType: "Control",
                        entityId: id,
                        details: `Control ${existingControl.controlNumber}: status changed from ${existingControl.implementationStatus} to ${status}`,
                        userId: req.user.id
                    }
                });

                return {
                    updatedControl,
                    changed: true
                };
            });

            if (result.notFound) {
                return res.status(404).json({
                    success: false,
                    message: "Control not found"
                });
            }

            res.json({
                success: true,
                message: result.changed
                    ? "Compliance status updated successfully"
                    : "Control already has this compliance status",
                data: result.updatedControl
            });

        } catch (error) {
            console.error("Control status update error:", error.message);

            res.status(500).json({
                success: false,
                message: "Unable to update compliance status"
            });
        }
    }
);

export default router;
