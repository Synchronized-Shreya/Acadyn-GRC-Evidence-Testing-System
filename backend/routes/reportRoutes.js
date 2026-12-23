
import express from "express";
import prisma from "../prisma.js";
import PDFDocument from "pdfkit";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import generateAuditReportTemplate from "../pdf-templates/auditReportTemplate.js";

const router = express.Router();

const reportAccess = [
  authMiddleware,
  roleMiddleware("ADMIN", "AUDITOR"),
];

const safeText = (value, fallback = "Not specified") => {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  return String(value).replace(
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,
    ""
  );
};

// Fetch audit and related database records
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
          email: true,
        },
      },

      tests: {
        orderBy: {
          testedAt: "desc",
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
                  implementationStatus: true,
                },
              },
            },
          },

          reviewer: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });
};

// Calculate evidence testing summary
const getSummary = (tests = []) => ({
  totalTests: tests.length,

  passed: tests.filter(
    (test) => test.result === "PASS"
  ).length,

  failed: tests.filter(
    (test) => test.result === "FAIL"
  ).length,

  needsReview: tests.filter(
    (test) => test.result === "NEEDS_REVIEW"
  ).length,
});

// Adapt actual database structure to the PDF template structure
const prepareAuditForPDF = (audit) => {
  return {
    ...audit,

    tests: (audit.tests || []).map((test) => ({
      id: test.id,
      result: test.result,
      comments: test.comments,
      testedAt: test.testedAt,

      // Control is related through evidence in the database
      control: test.evidence?.control || null,

      // Evidence details
      evidence: test.evidence || null,

      // Reviewer belongs to the individual testing record
      reviewer: test.reviewer || null,
    })),
  };
};

// DOWNLOAD PROFESSIONAL AUDIT REPORT
router.get("/:auditId/pdf", ...reportAccess, async (req, res) => {
  try {
    const { auditId } = req.params;

    const audit = await getAuditReport(auditId);

    if (!audit) {
      return res.status(404).json({
        success: false,
        message: "Audit not found",
      });
    }

    const safeAuditId = auditId.replace(
      /[^a-zA-Z0-9_-]/g,
      "_"
    );

    const pdfAudit = prepareAuditForPDF(audit);

    const doc = new PDFDocument({
      size: "A4",
      margin: 48,
      bufferPages: true,
      autoFirstPage: true,
      info: {
        Title: `Internal Information Security Audit Report - ${safeText(audit.title)}`,
        Author: "Acadyn Technologies",
        Subject: "ISO 27001 Internal Audit Report",
        Creator: "Acadyn GRC Evidence Testing System",
      },
    });

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="Acadyn-Audit-Report-${safeAuditId}.pdf"`
    );

    res.setHeader("Cache-Control", "no-store");

    doc.on("error", (error) => {
      console.error("PDF document stream error:", error.message);

      if (!res.destroyed) {
        res.destroy(error);
      }
    });

    doc.pipe(res);

    generateAuditReportTemplate(doc, pdfAudit);

    doc.end();

  } catch (error) {
    console.error(
      "Professional audit PDF generation error:",
      error
    );

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Unable to generate professional audit report",
      });
    }

    res.destroy(error);
  }
});

// GET AUDIT REPORT DATA
router.get("/:auditId", ...reportAccess, async (req, res) => {
  try {
    const { auditId } = req.params;

    const audit = await getAuditReport(auditId);

    if (!audit) {
      return res.status(404).json({
        success: false,
        message: "Audit not found",
      });
    }

    const summary = getSummary(audit.tests);

    const findings = audit.tests.map((test) => ({
      testId: test.id,
      result: test.result,
      comments: test.comments,
      testedAt: test.testedAt,

      evidence: {
        fileName: test.evidence?.originalName || null,
        description: test.evidence?.description || null,
        status: test.evidence?.status || null,
      },

      control: {
        controlNumber:
          test.evidence?.control?.controlNumber || null,

        title: test.evidence?.control?.title || null,

        domain: test.evidence?.control?.domain || null,

        implementationStatus:
          test.evidence?.control?.implementationStatus || null,
      },

      reviewer: test.reviewer,
    }));

    return res.json({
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
          createdAt: audit.createdAt,
        },

        auditor: audit.auditor,
        summary,
        findings,
      },
    });

  } catch (error) {
    console.error(
      "Report generation error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to generate audit report",
    });
  }
});

export default router;
