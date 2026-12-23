
import {
  drawDocumentHeader,
  drawSectionHeading,
  drawParagraph,
  drawKeyValueTable,
  drawDataTable,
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

  if (Number.isNaN(date.getTime())) return "Not recorded";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const normalizeResult = (value) =>
  String(value || "NEEDS_REVIEW").toUpperCase().replaceAll(" ", "_");

const getTestSummary = (tests = []) => {
  const summary = {
    total: tests.length,
    pass: 0,
    fail: 0,
    needsReview: 0,
  };

  tests.forEach((test) => {
    const result = normalizeResult(test.result);

    if (result === "PASS") summary.pass += 1;
    else if (result === "FAIL") summary.fail += 1;
    else summary.needsReview += 1;
  });

  return summary;
};

const getControlName = (test) =>
  safeText(test.control?.title || test.control?.number);

const getEvidenceName = (test) =>
  safeText(test.evidence?.originalName);

const getFindingText = (test) =>
  safeText(test.comments, "No finding remarks recorded");

const getTestRows = (tests) =>
  tests.map((test) => ({
    control: safeText(test.control?.number),
    controlName: getControlName(test),
    evidence: getEvidenceName(test),
    result: normalizeResult(test.result),
    remarks: getFindingText(test),
  }));

const getFindings = (tests) =>
  tests.filter((test) => normalizeResult(test.result) === "FAIL");

const getObservations = (tests) =>
  tests.filter(
    (test) => normalizeResult(test.result) === "NEEDS_REVIEW"
  );

const generateAuditReportTemplate = (doc, audit) => {
  const tests = Array.isArray(audit.tests) ? audit.tests : [];
  const summary = getTestSummary(tests);

  const findings = getFindings(tests);
  const observations = getObservations(tests);

  const auditId = safeText(audit.id);
  const auditTitle = safeText(audit.title);
  const auditStatus = safeText(audit.status);

  // --------------------------------------------------
  // DOCUMENT HEADER
  // --------------------------------------------------

  drawDocumentHeader(doc, {
    organization: "ACADYN TECHNOLOGIES",
    subtitle: "INFORMATION SECURITY MANAGEMENT SYSTEM",
    documentTitle: "Internal Information Security Audit Report",
    documentId: `AUD-${auditId}`,
    version: "1.0",
    classification: "CONFIDENTIAL",
  });

  // --------------------------------------------------
  // 01. DOCUMENT CONTROL
  // --------------------------------------------------

  drawSectionHeading(doc, "01", "Document Control");

  drawKeyValueTable(doc, [
    { label: "Document Title", value: "Internal Information Security Audit Report" },
    { label: "Document ID", value: `AUD-${auditId}` },
    { label: "Document Version", value: "1.0" },
    { label: "Document Classification", value: "Confidential" },
    { label: "Audit Reference", value: auditId },
    { label: "Prepared By", value: audit.auditor?.name },
    { label: "Document Creation Date", value: formatDate(audit.createdAt) },
  ]);

  // --------------------------------------------------
  // 02. AUDIT OVERVIEW
  // --------------------------------------------------

  drawSectionHeading(doc, "02", "Audit Overview");

  drawKeyValueTable(doc, [
    { label: "Audit Title", value: auditTitle },
    { label: "Audit Status", value: auditStatus },
    { label: "Assigned Auditor", value: audit.auditor?.name },
    { label: "Audit Start Date", value: formatDate(audit.startDate) },
    { label: "Audit End Date", value: formatDate(audit.endDate) },
  ]);

  // --------------------------------------------------
  // 03. AUDIT INFORMATION
  // --------------------------------------------------

  drawSectionHeading(doc, "03", "Audit Information");

  drawParagraph(
    doc,
    "This section records the available information associated with the internal information security audit."
  );

  drawKeyValueTable(doc, [
    { label: "Audit Reference ID", value: auditId },
    { label: "Audit Title", value: auditTitle },
    { label: "Audit Owner / Auditor", value: audit.auditor?.name },
    { label: "Auditor Email", value: audit.auditor?.email },
    { label: "Audit Status", value: auditStatus },
  ]);

  // --------------------------------------------------
  // 04. AUDIT SCOPE
  // --------------------------------------------------

  drawSectionHeading(doc, "04", "Audit Scope");

  drawParagraph(doc, safeText(audit.scope));

  // --------------------------------------------------
  // 05. EVIDENCE TESTING SUMMARY
  // --------------------------------------------------

  drawSectionHeading(doc, "05", "Evidence Testing Summary");

  drawParagraph(
    doc,
    "The following table presents the consolidated results of the evidence testing records associated with this audit."
  );

  drawKeyValueTable(doc, [
    { label: "Total Testing Records", value: summary.total },
    { label: "Passed Tests", value: summary.pass },
    { label: "Failed Tests", value: summary.fail },
    { label: "Tests Requiring Review", value: summary.needsReview },
  ]);

  drawDataTable(
    doc,
    [
      { header: "CONTROL ID", key: "control", width: 0.18 },
      { header: "CONTROL NAME", key: "controlName", width: 0.42 },
      { header: "RESULT", key: "result", width: 0.18 },
      { header: "EVIDENCE", key: "evidence", width: 0.22 },
    ],
    getTestRows(tests)
  );

  // --------------------------------------------------
  // 06. AUDIT FINDINGS
  // --------------------------------------------------

  drawSectionHeading(doc, "06", "Audit Findings");

  drawParagraph(
    doc,
    "This section identifies testing records marked as FAIL."
  );

  if (findings.length === 0) {
    drawParagraph(
      doc,
      "No failed testing records were recorded for this audit."
    );
  } else {
    drawDataTable(
      doc,
      [
        { header: "CONTROL ID", key: "control", width: 0.16 },
        { header: "CONTROL", key: "controlName", width: 0.29 },
        { header: "EVIDENCE", key: "evidence", width: 0.25 },
        { header: "FINDING / REMARKS", key: "remarks", width: 0.30 },
      ],
      getTestRows(findings)
    );
  }

  // --------------------------------------------------
  // 07. AUDIT OBSERVATIONS
  // --------------------------------------------------

  drawSectionHeading(doc, "07", "Audit Observations");

  drawParagraph(
    doc,
    "This section identifies testing records requiring additional review."
  );

  if (observations.length === 0) {
    drawParagraph(
      doc,
      "No testing records requiring review were recorded."
    );
  } else {
    drawDataTable(
      doc,
      [
        { header: "CONTROL ID", key: "control", width: 0.17 },
        { header: "CONTROL NAME", key: "controlName", width: 0.30 },
        { header: "EVIDENCE", key: "evidence", width: 0.25 },
        { header: "OBSERVATION", key: "remarks", width: 0.28 },
      ],
      getTestRows(observations)
    );
  }

  // --------------------------------------------------
  // 08. AUDIT CONCLUSION
  // --------------------------------------------------

  drawSectionHeading(doc, "08", "Audit Conclusion");

  drawParagraph(
    doc,
    `Audit status: ${auditStatus}.`
  );

  drawParagraph(
    doc,
    `A total of ${summary.total} testing records were available, comprising ${summary.pass} PASS, ${summary.fail} FAIL and ${summary.needsReview} NEEDS REVIEW results.`
  );

  drawBulletList(doc, [
    `Passed testing records: ${summary.pass}`,
    `Failed testing records: ${summary.fail}`,
    `Testing records requiring review: ${summary.needsReview}`,
  ]);

  drawParagraph(
    doc,
    "The audit conclusion should be interpreted in conjunction with the recorded audit scope, testing results and findings presented in this report."
  );

  // --------------------------------------------------
  // 09. REVIEW AND APPROVAL
  // --------------------------------------------------

  drawSectionHeading(doc, "09", "Review and Approval");

  drawKeyValueTable(doc, [
    {
      label: "Prepared By",
      value: audit.auditor?.name,
    },
    {
      label: "Prepared By Email",
      value: audit.auditor?.email,
    },
    {
      label: "Reviewer",
      value: audit.reviewer?.name,
    },
    {
      label: "Review Status",
      value: audit.reviewer ? "Reviewer recorded" : "Not recorded",
    },
  ]);

  drawParagraph(
    doc,
    "Review and approval information is presented according to the records available in the system. No approval or signature is implied where it has not been recorded."
  );

  // Add page numbers after all report content has been generated.
  addPageNumbers(doc);

  return doc;
};

export default generateAuditReportTemplate;
