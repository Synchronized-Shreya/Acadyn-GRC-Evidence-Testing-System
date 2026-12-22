
import express from "express";
import prisma from "../prisma.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const MAX_LIMIT = 100;

const controlSelect = {
    id: true,
    controlNumber: true,
    title: true,
    description: true,
    domain: true,
    implementationStatus: true,
    createdAt: true,
    updatedAt: true
};

// Get all controls with optional filters
router.get("/", authMiddleware, async (req, res) => {
    try {
        const { domain, search } = req.query;

        const page = req.query.page === undefined
            ? 1
            : Number(req.query.page);

        const limit = req.query.limit === undefined
            ? 100
            : Number(req.query.limit);

        if (
            !Number.isInteger(page) ||
            page < 1 ||
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > MAX_LIMIT
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination. Page must be positive and limit must be between 1 and 100."
            });
        }

        if (
            domain !== undefined &&
            (typeof domain !== "string" || !domain.trim() || domain.length > 100)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid domain filter"
            });
        }

        if (
            search !== undefined &&
            (typeof search !== "string" || !search.trim() || search.length > 100)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid search query"
            });
        }

        const where = {};

        if (domain) {
            where.domain = domain.trim();
        }

        if (search) {
            const searchTerm = search.trim();

            where.OR = [
                {
                    controlNumber: {
                        contains: searchTerm
                    }
                },
                {
                    title: {
                        contains: searchTerm
                    }
                }
            ];
        }

        const [controls, total] = await Promise.all([
            prisma.control.findMany({
                where,
                select: controlSelect,
                orderBy: {
                    controlNumber: "asc"
                },
                skip: (page - 1) * limit,
                take: limit
            }),

            prisma.control.count({ where })
        ]);

        res.json({
            success: true,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            filters: {
                domain,
                search
            },
            data: controls
        });

    } catch (error) {
        console.error("Controls fetch error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch controls"
        });
    }
});

export default router;
