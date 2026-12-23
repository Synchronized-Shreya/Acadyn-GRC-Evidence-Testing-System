
import { useEffect, useMemo, useState } from "react";

function EvidenceTestingFunction() {
  const [evidence, setEvidence] = useState([]);
  const [audits, setAudits] = useState([]);
  const [tests, setTests] = useState([]);

  const [evidenceId, setEvidenceId] = useState("");
  const [auditId, setAuditId] = useState("");
  const [result, setResult] = useState("NEEDS_REVIEW");
  const [comments, setComments] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const API_URL = import.meta.env.VITE_API_URL;

  const getAuthHeaders = () => ({
    Authorization: `Bearer ${sessionStorage.getItem("grc_token")}`
  });

  // FETCH EVIDENCE, AUDITS AND TEST HISTORY
  const fetchData = async (showLoader = false) => {
    try {
      if (showLoader) setLoading(true);

      setError("");

      const headers = getAuthHeaders();

      const [evidenceResponse, auditResponse, testsResponse] =
        await Promise.all([
          fetch(`${API_URL}/evidence`, { headers }),
          fetch(`${API_URL}/audits`, { headers }),
          fetch(`${API_URL}/evidence/tests`, { headers })
        ]);

      const [evidenceData, auditData, testsData] = await Promise.all([
        evidenceResponse.json(),
        auditResponse.json(),
        testsResponse.json()
      ]);

      if (
        !evidenceResponse.ok ||
        !auditResponse.ok ||
        !testsResponse.ok ||
        !evidenceData.success ||
        !auditData.success ||
        !testsData.success
      ) {
        throw new Error(
          evidenceData.message ||
          auditData.message ||
          testsData.message ||
          "Unable to load testing information."
        );
      }

      // Always update the complete evidence dropdown list
      setEvidence(
        Array.isArray(evidenceData.data) ? evidenceData.data : []
      );

      setAudits(
        Array.isArray(auditData.data) ? auditData.data : []
      );

      setTests(
        Array.isArray(testsData.data) ? testsData.data : []
      );

    } catch (err) {
      setError(err.message || "Unable to load testing data.");
    } finally {
      setLoading(false);
    }
  };

  // AUTOMATIC EVIDENCE SYNCHRONIZATION
  useEffect(() => {
    // Initial fetch when page opens
    fetchData(true);

    // Refresh evidence every 5 seconds
    const refreshInterval = setInterval(() => {
      fetchData(false);
    }, 5000);

    // Refresh immediately when user returns to this tab
    const handleFocus = () => {
      fetchData(false);
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchData(false);
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(refreshInterval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, []);

  // SUBMIT TEST RESULT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!evidenceId) {
      setError("Please select evidence to test.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/evidence/${evidenceId}/test`,
        {
          method: "POST",
          headers: {
            ...getAuthHeaders(),
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            result,
            comments,
            auditId: auditId || null
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Evidence testing failed.");
      }

      setMessage("Evidence testing result submitted successfully!");

      setEvidenceId("");
      setAuditId("");
      setResult("NEEDS_REVIEW");
      setComments("");

      await fetchData(false);

    } catch (err) {
      setError(err.message || "Unable to submit testing result.");
    } finally {
      setSubmitting(false);
    }
  };

  // SUMMARY COUNTS
  const passed = tests.filter(
    (test) => test.result === "PASS"
  ).length;

  const failed = tests.filter(
    (test) => test.result === "FAIL"
  ).length;

  const needsReview = tests.filter(
    (test) => test.result === "NEEDS_REVIEW"
  ).length;

  // FILTER TEST HISTORY
  const filteredTests = useMemo(() => {
    const searchText = search.toLowerCase();

    return tests.filter((test) => {
      const evidenceName = (
        test.evidence?.originalName || ""
      ).toLowerCase();

      const controlNumber = (
        test.evidence?.control?.controlNumber || ""
      ).toLowerCase();

      const reviewer = (
        test.reviewer?.name || ""
      ).toLowerCase();

      const commentsText = (
        test.comments || ""
      ).toLowerCase();

      return (
        evidenceName.includes(searchText) ||
        controlNumber.includes(searchText) ||
        reviewer.includes(searchText) ||
        commentsText.includes(searchText)
      );
    });
  }, [tests, search]);

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const formatResult = (value) => {
    const labels = {
      PASS: "Passed",
      FAIL: "Failed",
      NEEDS_REVIEW: "Needs Review"
    };

    return labels[value] || value || "N/A";
  };

  return (
    <section className="testing-page">

      {/* PAGE HEADER */}
      <div className="testing-heading">
        <div>
          <span className="testing-eyebrow">
            ISO 27001:2022 / AUDIT ASSURANCE
          </span>

          <h1>Evidence Testing</h1>

          <p>
            Evaluate supporting documents and record audit testing results.
          </p>
        </div>

        <div className="testing-count-card">
          <span className="testing-count-icon">✓</span>

          <div>
            <strong>{tests.length}</strong>
            <span>Total Testing Records</span>
          </div>
        </div>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="testing-alert testing-alert-error">
          <span>!</span>
          {error}
        </div>
      )}

      {message && (
        <div className="testing-alert testing-alert-success">
          <span>✓</span>
          {message}
        </div>
      )}

      {loading ? (
        <div className="testing-loading">
          <div className="testing-loader"></div>
          <p>Loading evidence testing records...</p>
        </div>
      ) : (
        <>

          {/* SUMMARY CARDS */}
          <div className="testing-stats">

            <div className="testing-stat-card">
              <div className="testing-stat-icon testing-icon-total">
                ▤
              </div>
              <div>
                <span>Total Tests</span>
                <strong>{tests.length}</strong>
              </div>
            </div>

            <div className="testing-stat-card">
              <div className="testing-stat-icon testing-icon-pass">
                ✓
              </div>
              <div>
                <span>Passed</span>
                <strong>{passed}</strong>
              </div>
            </div>

            <div className="testing-stat-card">
              <div className="testing-stat-icon testing-icon-fail">
                !
              </div>
              <div>
                <span>Failed</span>
                <strong>{failed}</strong>
              </div>
            </div>

            <div className="testing-stat-card">
              <div className="testing-stat-icon testing-icon-review">
                ◷
              </div>
              <div>
                <span>Needs Review</span>
                <strong>{needsReview}</strong>
              </div>
            </div>

          </div>

          {/* TEST SUBMISSION FORM */}
          <div className="testing-form-card">

            <div className="testing-section-heading">
              <div className="testing-section-icon">
                ✓
              </div>

              <div>
                <h2>Submit Evidence Test</h2>
                <p>
                  Review an uploaded document and record your findings.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="testing-form">

              <div className="testing-form-grid">

                {/* EVIDENCE DROPDOWN */}
                <div className="testing-form-group testing-full-width">
                  <label htmlFor="test-evidence">
                    Select Evidence
                    <span>*</span>
                  </label>

                  <select
                    id="test-evidence"
                    value={evidenceId}
                    onChange={(e) => setEvidenceId(e.target.value)}
                    required
                  >
                    <option value="">
                      Choose evidence to test
                    </option>

                    {evidence.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.originalName} -{" "}
                        {item.control?.controlNumber || "N/A"}
                      </option>
                    ))}
                  </select>

                  <small>
                    {evidence.length > 0
                      ? `${evidence.length} uploaded evidence document(s) available for testing. New uploads synchronize automatically.`
                      : "No uploaded evidence available. Upload a document in Evidence Management first."}
                  </small>
                </div>

                {/* AUDIT */}
                <div className="testing-form-group">
                  <label htmlFor="test-audit">
                    Link to Audit
                  </label>

                  <select
                    id="test-audit"
                    value={auditId}
                    onChange={(e) => setAuditId(e.target.value)}
                  >
                    <option value="">No audit selected</option>

                    {audits.map((audit) => (
                      <option key={audit.id} value={audit.id}>
                        {audit.title}
                      </option>
                    ))}
                  </select>

                  <small>
                    Optional: associate this test with an audit.
                  </small>
                </div>

                {/* RESULT */}
                <div className="testing-form-group">
                  <label htmlFor="test-result">
                    Testing Result
                    <span>*</span>
                  </label>

                  <select
                    id="test-result"
                    value={result}
                    onChange={(e) => setResult(e.target.value)}
                    required
                  >
                    <option value="PASS">Pass</option>
                    <option value="FAIL">Fail</option>
                    <option value="NEEDS_REVIEW">Needs Review</option>
                  </select>

                  <small>
                    Select the outcome of your evidence evaluation.
                  </small>
                </div>

                {/* COMMENTS */}
                <div className="testing-form-group testing-full-width">
                  <label htmlFor="test-comments">
                    Auditor Comments
                  </label>

                  <textarea
                    id="test-comments"
                    rows={4}
                    maxLength={2000}
                    placeholder="Record observations, findings, control gaps or recommendations..."
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                  />

                  <small>
                    {comments.length}/2000 characters
                  </small>
                </div>

              </div>

              <div className="testing-form-footer">
                <p>* Required fields</p>

                <button
                  type="submit"
                  className="testing-submit-button"
                  disabled={submitting || evidence.length === 0}
                >
                  {submitting ? (
                    "Submitting Result..."
                  ) : (
                    <>
                      <span>✓</span>
                      Submit Test Result
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>

          {/* TESTING HISTORY */}
          <div className="testing-history-card">

            <div className="testing-history-header">
              <div>
                <h2>Evidence Testing History</h2>
                <p>
                  Review previous testing decisions and auditor observations.
                </p>
              </div>

              <span className="testing-record-badge">
                {filteredTests.length} Records
              </span>
            </div>

            {/* SEARCH */}
            <div className="testing-table-toolbar">
              <div className="testing-search">
                <span>⌕</span>

                <input
                  type="text"
                  placeholder="Search evidence, control, reviewer or comments..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* TABLE */}
            <div className="testing-table-scroll">
              <table className="testing-table">

                <thead>
                  <tr>
                    <th>EVIDENCE DOCUMENT</th>
                    <th>CONTROL</th>
                    <th>RESULT</th>
                    <th>REVIEWER</th>
                    <th>COMMENTS</th>
                    <th>TEST DATE</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTests.map((test) => (
                    <tr key={test.id}>

                      <td>
                        <div className="testing-document-cell">
                          <div className="testing-file-icon">
                            ▤
                          </div>

                          <strong>
                            {test.evidence?.originalName || "N/A"}
                          </strong>
                        </div>
                      </td>

                      <td>
                        <span className="testing-control-tag">
                          {test.evidence?.control?.controlNumber || "N/A"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`testing-result-badge testing-result-${(
                            test.result || ""
                          ).toLowerCase()}`}
                        >
                          {formatResult(test.result)}
                        </span>
                      </td>

                      <td>
                        <span className="testing-reviewer">
                          {test.reviewer?.name || "N/A"}
                        </span>
                      </td>

                      <td>
                        <span className="testing-comments">
                          {test.comments || "No comments"}
                        </span>
                      </td>

                      <td>
                        <span className="testing-date">
                          {formatDate(test.testedAt)}
                        </span>
                      </td>

                    </tr>
                  ))}

                  {filteredTests.length === 0 && (
                    <tr>
                      <td colSpan="6">
                        <div className="testing-empty-state">
                          <span>▤</span>
                          <strong>No testing records found</strong>
                          <p>
                            Submit a test result or try a different search.
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>
            </div>

            <div className="testing-table-footer">
              Showing {filteredTests.length} of {tests.length} testing records
            </div>

          </div>

        </>
      )}
    </section>
  );
}

export default EvidenceTestingFunction;
