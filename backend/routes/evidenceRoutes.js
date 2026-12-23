
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";
import PDFDocument from "pdfkit";

import prisma from "../prisma.js";
import authMiddleware from "../middleware/authMiddleware.js";
import generateEvidenceReportTemplate from "../pdf-templates/evidenceReportTemplate.js";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDirectory = path.resolve(__dirname, "../uploads");

fs.mkdirSync(uploadDirectory, { recursive: true });

const allowedTypes = {
    "application/pdf": ".pdf",
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "application/msword": ".doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
    "application/vnd.ms-excel": ".xls",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx"
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {
        const extension = allowedTypes[file.mimetype];

        if (!extension) {
            return cb(new Error("Unsupported file type"));
        }

        cb(null, crypto.randomUUID() + extension);
    }
});

const fileFilter = (req, file, cb) => {
    if (!allowedTypes[file.mimetype]) {
        return cb(new Error("Unsupported file type"));
    }

    cb(null, true);
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1,
        fields: 5,
        fieldSize: 2048
    }
});

// ==========================================
// UPLOAD EVIDENCE
// ==========================================

router.post(
    "/upload",
    authMiddleware,
    (req, res, next) => {
        upload.single("evidence")(req, res, (error) => {
            if (error) {
                const message =
                    error.code === "LIMIT_FILE_SIZE"
                        ? "File size must not exceed 10 MB"
                        : error.message || "File upload failed";

                return res.status(400).json({
                    success: false,
                    message
                });
            }

            next();
        });
    },
    async (req, res) => {
        try {
            const { controlId, description } = req.body;

            if (!req.file || !controlId) {
                return res.status(400).json({
                    success: false,
                    message: "File and control ID are required"
                });
            }

            if (
                typeof controlId !== "string" ||
                (description !== undefined &&
                    (typeof description !== "string" ||
                    description.length > 2000))
            ) {
                fs.unlinkSync(req.file.path);

                return res.status(400).json({
                    success: false,
                    message: "Invalid control ID or description"
                });
            }

            const control = await prisma.control.findUnique({
                where: { id: controlId },
                select: { id: true }
            });

            if (!control) {
                fs.unlinkSync(req.file.path);

                return res.status(404).json({
                    success: false,
                    message: "Control not found"
                });
            }

            const uploadedById = req.user.id;

            const evidence = await prisma.$transaction(async (tx) => {
                const newEvidence = await tx.evidence.create({
                    data: {
                        fileName: req.file.filename,
                        originalName: path.basename(req.file.originalname),
                        filePath: req.file.path,
                        mimeType: req.file.mimetype,
                        fileSize: req.file.size,
                        description: description?.trim() || null,
                        controlId,
                        uploadedById
                    }
                });

                await tx.auditLog.create({
                    data: {
                        action: "EVIDENCE_UPLOADED",
                        entityType: "Evidence",
                        entityId: newEvidence.id,
                        details: "Evidence file uploaded",
                        userId: uploadedById
                    }
                });

                return newEvidence;
            });

            const { filePath, ...safeEvidence } = evidence;

            res.status(201).json({
                success: true,
                message: "Evidence uploaded successfully",
                data: safeEvidence
            });

        } catch (error) {
            console.error("Evidence upload error:", error.message);

            if (req.file?.path && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }

            res.status(500).json({
                success: false,
                message: "Unable to upload evidence"
            });
        }
    }
);

// ==========================================
// DOWNLOAD EVIDENCE DOCUMENTATION PDF
// ==========================================

router.get("/:evidenceId/pdf", authMiddleware, async (req, res) => {
    try {
        const { evidenceId } = req.params;

        const evidence = await prisma.evidence.findUnique({
            where: {
                id: evidenceId
            },
            include: {
                control: true,
                uploadedBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        if (!evidence) {
            return res.status(404).json({
                success: false,
                message: "Evidence not found"
            });
        }

        const pdf = new PDFDocument({
            size: "A4",
            margin: 48,
            bufferPages: true,
            info: {
                Title: "Evidence Documentation Report",
                Author: "Acadyn Technologies",
                Subject: "ISO 27001 Evidence Documentation",
                Creator: "Acadyn GRC Evidence Testing System"
            }
        });

        const safeFileName = `Evidence_Report_${String(evidence.id)
            .replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`;

        res.setHeader("Content-Type", "application/pdf");

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${safeFileName}"`
        );

        pdf.pipe(res);

        try {
            generateEvidenceReportTemplate(pdf, evidence);
            pdf.end();
        } catch (templateError) {
            console.error(
                "Evidence PDF template error:",
                templateError.message
            );

            pdf.destroy(templateError);
        }

    } catch (error) {
        console.error("Evidence PDF generation error:", error.message);

        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                message: "Unable to generate evidence report"
            });
        } else {
            res.destroy(error);
        }
    }
});

export default router;
