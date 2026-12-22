
import express from "express";
import prisma from "../prisma.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

const logAccess = [
    authMiddleware,
    roleMiddleware("ADMIN", "AUDITOR")
];

const MAX_LIMIT = 100;

const logSelect = {
    id: true,
    action: true,
    entityType: true,
    entityId: true,
    details: true,
    userId: true,
    createdAt: true,
    user: {
        select: {
            id: true,
            name: true,
            email: true
        }
    }
};

const parseDate = (value) => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return null;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
        return null;
    }

    return date;
};

const getPagination = (query) => {
    const page = query.page === undefined ? 1 : Number(query.page);
    const limit = query.limit === undefined ? 50 : Number(query.limit);

    if (
        !Number.isInteger(page) ||
        page < 1 ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > MAX_LIMIT
    ) {
        return null;
    }

    return { page, limit };
};

// Get all activity logs with filters
router.get("/", ...logAccess, async (req, res) => {
    try {
        const {
            action,
            entityType,
            userId,
            startDate,
            endDate
        } = req.query;

        const pagination = getPagination(req.query);

        if (!pagination) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination. Page must be positive and limit must be between 1 and 100."
            });
        }

        for (const [field, value] of Object.entries({
            action,
            entityType,
            userId
        })) {
            if (
                value !== undefined &&
                (typeof value !== "string" || !value.trim() || value.length > 200)
            ) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid ${field} filter`
                });
            }
        }

        const start = startDate ? parseDate(startDate) : null;
        const end = endDate ? parseDate(endDate) : null;

        if (startDate && !start) {
            return res.status(400).json({
                success: false,
                message: "Invalid start date. Use YYYY-MM-DD."
            });
        }

        if (endDate && !end) {
            return res.status(400).json({
                success: false,
                message: "Invalid end date. Use YYYY-MM-DD."
            });
        }

        if (start && end && end < start) {
            return res.status(400).json({
                success: false,
                message: "End date cannot be earlier than start date"
            });
        }

        const where = {};

        if (action) where.action = action.trim();
        if (entityType) where.entityType = entityType.trim();
        if (userId) where.userId = userId.trim();

        if (start || end) {
            where.createdAt = {};

            if (start) {
                where.createdAt.gte = start;
            }

            if (end) {
                const nextDay = new Date(end);
                nextDay.setUTCDate(nextDay.getUTCDate() + 1);
                where.createdAt.lt = nextDay;
            }
        }

        const [logs, total] = await Promise.all([
            prisma.auditLog.findMany({
                where,
                select: logSelect,
                orderBy: {
                    createdAt: "desc"
                },
                skip: (pagination.page - 1) * pagination.limit,
                take: pagination.limit
            }),

            prisma.auditLog.count({ where })
        ]);

        res.json({
            success: true,
            total,
            page: pagination.page,
            limit: pagination.limit,
            totalPages: Math.ceil(total / pagination.limit),
            filters: {
                action,
                entityType,
                userId,
                startDate,
                endDate
            },
            data: logs
        });

    } catch (error) {
        console.error("Activity logs fetch error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch activity logs"
        });
    }
});

// Get activity logs for a specific user
router.get("/user/:userId", ...logAccess, async (req, res) => {
    try {
        const { userId } = req.params;

        if (!userId || userId.length > 200) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const pagination = getPagination(req.query);

        if (!pagination) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination. Page must be positive and limit must be between 1 and 100."
            });
        }

        const where = { userId };

        const [logs, total] = await Promise.all([
            prisma.auditLog.findMany({
                where,
                select: logSelect,
                orderBy: {
                    createdAt: "desc"
                },
                skip: (pagination.page - 1) * pagination.limit,
                take: pagination.limit
            }),

            prisma.auditLog.count({ where })
        ]);

        res.json({
            success: true,
            total,
            page: pagination.page,
            limit: pagination.limit,
            totalPages: Math.ceil(total / pagination.limit),
            data: logs
        });

    } catch (error) {
        console.error("User activity logs fetch error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch user activity logs"
        });
    }
});

export default router;
