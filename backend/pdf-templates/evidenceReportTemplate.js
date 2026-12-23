
import {
  drawDocumentHeader,
  drawSectionHeading,
  drawParagraph,
  drawKeyValueTable,
  drawBulletList,
  addPageNumbers,
} from "../utils/pdfDesignSystem.js";

const safeText = (value, fallback = "Not recorded") => {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  return String(value);
};

const formatDate = (value) => {
  if (!value) return "Not recorded";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not recorded";
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const normalizeStatus = (status) => {
  if (!status) return "Not recorded";

  return String(status)
    .replaceAll("_", " ")
    .toUpperCase();
};

export default function generateEvidenceReportTemplate(doc, evidence) {
  if (!evidence) {
    throw new Error("Evidence information is required to generate the report.");
  }

  const control = evidence.control || {};
  const uploadedBy = evidence.uploadedBy || evidence.user || {};
  const reviewer = evidence.reviewer || {};

  drawDocumentHeader(doc, {
    organization: "ACADYN TECHNOLOGIES",
    title: "EVIDENCE DOCUMENTATION REPORT",
    subtitle: "ISO/IEC 27001:2022 Information Security Management System",
    documentId: `EVD-${safeText(evidence.id, "N/A")}`,
  });

  // 01 - Document Control
  drawSectionHeading(doc, "01", "Document Control");

  drawKeyValueTable(doc, [
    ["Document Title", "Evidence Documentation Report"],
    ["Organization", "Acadyn Technologies"],
    ["Evidence ID", safeText(evidence.id)],
    ["Evidence Name", safeText(evidence.originalName)],
    ["Document Type", "Evidence Record"],
    ["Generated On", formatDate(new Date())],
    ["Evidence Status", normalizeStatus(evidence.status)],
    ["Confidentiality", "Internal"],
  ]);

  // 02 - Evidence Overview
  drawSectionHeading(doc, "02", "Evidence Overview");

  drawParagraph(
    doc,
    "This report documents the evidence record maintained within the Acadyn Technologies GRC Evidence Testing System. It provides the available evidence information, its associated ISO/IEC 27001 control, and its recorded status."
  );

  // 03 - Evidence Information
  drawSectionHeading(doc, "03", "Evidence Information");

  drawKeyValueTable(doc, [
    ["Evidence ID", safeText(evidence.id)],
    ["File Name", safeText(evidence.originalName)],
    ["Description", safeText(evidence.description)],
    ["Upload Date", formatDate(evidence.createdAt || evidence.uploadedAt)],
    ["Uploaded By", safeText(uploadedBy.name)],
    ["Current Status", normalizeStatus(evidence.status)],
  ]);

  // 04 - Associated ISO 27001 Control
  drawSectionHeading(doc, "04", "Associated ISO 27001 Control");

  drawKeyValueTable(doc, [
    ["Control Number", safeText(control.controlNumber)],
    ["Control Title", safeText(control.title)],
    ["Control Domain", safeText(control.domain)],
    [
      "Implementation Status",
      normalizeStatus(control.implementationStatus),
    ],
  ]);

  // 05 - Evidence Description
  drawSectionHeading(doc, "05", "Evidence Description");

  drawParagraph(
    doc,
    safeText(
      evidence.description,
      "No evidence description has been recorded for this document."
    )
  );

  // 06 - Evidence Status
  drawSectionHeading(doc, "06", "Evidence Status");

  drawKeyValueTable(doc, [
    ["Recorded Status", normalizeStatus(evidence.status)],
    ["Last Updated", formatDate(evidence.updatedAt)],
  ]);

  drawParagraph(
    doc,
    "The status displayed in this section represents the status recorded in the evidence management system at the time this report was generated. This report does not independently validate the authenticity or adequacy of the uploaded evidence."
  );

  // 07 - Audit Traceability
  drawSectionHeading(doc, "07", "Audit Traceability");

  const hasAuditReference =
    evidence.auditId ||
    evidence.auditTestId ||
    evidence.testResult;

  if (hasAuditReference) {
    drawKeyValueTable(doc, [
      ["Audit ID", safeText(evidence.auditId)],
      ["Audit Test ID", safeText(evidence.auditTestId)],
      ["Testing Result", normalizeStatus(evidence.testResult)],
    ]);
  } else {
    drawParagraph(
      doc,
      "No audit testing reference was supplied with this evidence record. Audit traceability can be established when the evidence is associated with an audit testing activity."
    );
  }

  // 08 - Review Information
  drawSectionHeading(doc, "08", "Review Information");

  drawKeyValueTable(doc, [
    ["Reviewer", safeText(reviewer.name)],
    ["Review Status", normalizeStatus(evidence.reviewStatus)],
    ["Review Date", formatDate(evidence.reviewedAt)],
  ]);

  // 09 - Documentation Notes
  drawSectionHeading(doc, "09", "Documentation Notes");

  drawBulletList(doc, [
    "This report reflects information available in the GRC Evidence Testing System.",
    "Evidence status is displayed as recorded in the application.",
    "The presence of an uploaded document does not automatically establish control effectiveness.",
    "Evidence testing and audit conclusions must be documented separately.",
    "Missing information is identified as Not recorded rather than assumed.",
  ]);

  drawParagraph(
    doc,
    "End of Evidence Documentation Report."
  );

  addPageNumbers(doc);
}
