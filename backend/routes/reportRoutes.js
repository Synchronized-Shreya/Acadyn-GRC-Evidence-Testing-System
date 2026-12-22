
import express from "express";
import prisma from "../prisma.js";
import PDFDocument from "pdfkit";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

const reportAccess = [
    authMiddleware,
    roleMiddleware("ADMIN", "AUDITOR")
];

// Safe text for PDF output
const safeText = (value, fallback = "Not specified") => {
    if (value === null || value === undefined || value === "") {
        return fallback;
    }

    return String(value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
};

// Fetch only the fields required for reports
const getAuditReport = async (auditId) => {
    return prisma.audit.findUnique({
        where: { id: auditId },
        select: {
            id: true,
            title: true,
            scope: true,
            status: true,
            startDate: true,
            endDate: true,
            createdAt: true,

            auditor: {
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            },

            tests: {
                orderBy: {
                    testedAt: "desc"
                },
                select: {
                    id: true,
                    result: true,
                    comments: true,
                    testedAt: true,

                    evidence: {
                        select: {
                            originalName: true,
                            description: true,
                            status: true,

                            control: {
                                select: {
                                    controlNumber: true,
                                    title: true,
                                    domain: true,
                                    implementationStatus: true
                                }
                            }
                        }
                    },

                    reviewer: {
                        select: {
                            id: true,
                            name: true,
                            email: true
                        }
                    }
                }
            }
        }
    });
};

// Calculate testing summary
const getSummary = (tests) => ({
    totalTests: tests.length,
    passed: tests.filter(test => test.result === "PASS").length,
    failed: tests.filter(test => test.result === "FAIL").length,
    needsReview: tests.filter(test => test.result === "NEEDS_REVIEW").length
});

// Download audit report as PDF
router.get("/:auditId/pdf", ...reportAccess, async (req, res) => {
    try {
        const { auditId } = req.params;

        const audit = await getAuditReport(auditId);

        if (!audit) {
            return res.status(404).json({
                success: false,
                message: "Audit not found"
            });
        }

        const summary = getSummary(audit.tests);

        const doc = new PDFDocument({
            margin: 50,
            size: "A4"
        });

        const safeAuditId = auditId.replace(/[^a-zA-Z0-9_-]/g, "_");

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `attachment; filename="Audit-Report-${safeAuditId}.pdf"`
        );

        doc.pipe(res);

        doc.fontSize(22).text(
            "ISO 27001 INTERNAL AUDIT REPORT",
            { align: "center" }
        );

        doc.moveDown();

        doc.fontSize(16).text("Audit Information");
        doc.moveDown(0.5);

        doc.fontSize(11);

        doc.text(`Audit Title: ${safeText(audit.title)}`);
        doc.text(`Scope: ${safeText(audit.scope)}`);
        doc.text(`Status: ${safeText(audit.status)}`);
        doc.text(`Auditor: ${safeText(audit.auditor?.name)}`);
        doc.text(`Start Date: ${audit.startDate ? audit.startDate.toISOString().slice(0, 10) : "Not specified"}`);
        doc.text(`End Date: ${audit.endDate ? audit.endDate.toISOString().slice(0, 10) : "Not specified"}`);

        doc.moveDown();

        doc.fontSize(16).text("Evidence Testing Summary");
        doc.moveDown(0.5);

        doc.fontSize(11);
        doc.text(`Total Tests: ${summary.totalTests}`);
        doc.text(`Passed: ${summary.passed}`);
        doc.text(`Failed: ${summary.failed}`);
        doc.text(`Needs Review: ${summary.needsReview}`);

        doc.moveDown();

        doc.fontSize(16).text("Audit Findings");
        doc.moveDown(0.5);

        if (audit.tests.length === 0) {
            doc.fontSize(11).text("No evidence testing findings available.");
        }

        audit.tests.forEach((test, index) => {
            if (doc.y > 680) {
                doc.addPage();
            }

            doc.fontSize(12).text(`Finding ${index + 1}`);
            doc.fontSize(10);

            doc.text(
                `Control: ${safeText(test.evidence?.control?.controlNumber)} - ${safeText(test.evidence?.control?.title)}`
            );

            doc.text(`Domain: ${safeText(test.evidence?.control?.domain)}`);

            doc.text(
                `Compliance Status: ${safeText(test.evidence?.control?.implementationStatus)}`
            );

            doc.text(`Evidence: ${safeText(test.evidence?.originalName)}`);
            doc.text(`Test Result: ${safeText(test.result)}`);
            doc.text(`Reviewer: ${safeText(test.reviewer?.name)}`);
            doc.text(`Comments: ${safeText(test.comments, "No comments")}`);

            doc.moveDown();
        });

        doc.moveDown();

        doc.fontSize(9).text(
            "Generated by GRC & Evidence Testing System",
            { align: "center" }
        );

        doc.end();

    } catch (error) {
        console.error("PDF report error:", error.message);

        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                message: "Unable to generate PDF report"
            });
        } else {
            res.destroy();
        }
    }
});

// Generate audit report data
router.get("/:auditId", ...reportAccess, async (req, res) => {
    try {
        const { auditId } = req.params;

        const audit = await getAuditReport(auditId);

        if (!audit) {
            return res.status(404).json({
                success: false,
                message: "Audit not found"
            });
        }

        const summary = getSummary(audit.tests);

        const findings = audit.tests.map(test => ({
            testId: test.id,
            result: test.result,
            comments: test.comments,
            testedAt: test.testedAt,

            evidence: {
                fileName: test.evidence.originalName,
                description: test.evidence.description,
                status: test.evidence.status
            },

            control: {
                controlNumber: test.evidence.control.controlNumber,
                title: test.evidence.control.title,
                domain: test.evidence.control.domain,
                implementationStatus: test.evidence.control.implementationStatus
            },

            reviewer: test.reviewer
        }));

        res.json({
            success: true,
            message: "Audit report generated successfully",

            report: {
                auditInformation: {
                    id: audit.id,
                    title: audit.title,
                    scope: audit.scope,
                    status: audit.status,
                    startDate: audit.startDate,
                    endDate: audit.endDate,
                    createdAt: audit.createdAt
                },

                auditor: audit.auditor,
                summary,
                findings
            }
        });

    } catch (error) {
        console.error("Report generation error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to generate audit report"
        });
    }
});

export default router;
