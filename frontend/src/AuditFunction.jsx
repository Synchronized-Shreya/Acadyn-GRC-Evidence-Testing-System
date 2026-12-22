
import { useEffect, useMemo, useState } from "react";

function AuditFunction() {
  const [audits, setAudits] = useState([]);
  const [title, setTitle] = useState("");
  const [scope, setScope] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const API_URL = import.meta.env.VITE_API_URL;

  const getAuthHeaders = () => ({
    Authorization: `Bearer ${sessionStorage.getItem("grc_token")}`,
  });

  // FETCH AUDITS
  const fetchAudits = async () => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/audits`, {
        headers: getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load audits.");
      }

      setAudits(result.data || []);
    } catch (err) {
      setError(err.message || "Unable to fetch audits.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAudits();
  }, []);

  // CREATE AUDIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setError("Please enter an audit title.");
      return;
    }

    if (startDate && endDate && endDate < startDate) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/audits`, {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          scope: scope.trim(),
          startDate: startDate || null,
          endDate: endDate || null,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Audit creation failed.");
      }

      setMessage("Audit created successfully!");

      setTitle("");
      setScope("");
      setStartDate("");
      setEndDate("");

      await fetchAudits();
    } catch (err) {
      setError(err.message || "Unable to create audit.");
    } finally {
      setSubmitting(false);
    }
  };

  // SUMMARY
  const totalTests = audits.reduce(
    (total, audit) => total + (audit._count?.tests ?? 0),
    0
  );

  const totalScope = audits.filter(
    (audit) => audit.scope?.trim()
  ).length;

  // SEARCH
  const filteredAudits = useMemo(() => {
    const searchText = search.toLowerCase();

    return audits.filter((audit) => {
      return (
        (audit.title || "").toLowerCase().includes(searchText) ||
        (audit.scope || "").toLowerCase().includes(searchText) ||
        (audit.auditor?.name || "").toLowerCase().includes(searchText) ||
        (audit.status || "").toLowerCase().includes(searchText)
      );
    });
  }, [audits, search]);

  // DATE FORMAT
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // STATUS FORMAT
  const formatStatus = (status) => {
    if (!status) return "N/A";

    return status.replaceAll("_", " ");
  };

  const getStatusClass = (status) => {
    const normalized = (status || "").toLowerCase();

    if (normalized.includes("complete")) return "audit-status-completed";
    if (normalized.includes("progress")) return "audit-status-progress";
    if (normalized.includes("cancel")) return "audit-status-cancelled";
    if (normalized.includes("planned")) return "audit-status-planned";

    return "audit-status-default";
  };

  return (
    <section className="audit-page">

      {/* PAGE HEADER */}
      <div className="audit-heading">
        <div>
          <span className="audit-eyebrow">
            ISO 27001:2022 / ASSURANCE
          </span>

          <h1>Audit Management</h1>

          <p>
            Plan, create and manage internal compliance audits.
          </p>
        </div>

        <div className="audit-count-card">
          <div className="audit-count-icon">▤</div>
          <div>
            <strong>{audits.length}</strong>
            <span>Total Audit Records</span>
          </div>
        </div>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="audit-alert audit-alert-error">
          <span>!</span>
          {error}
        </div>
      )}

      {message && (
        <div className="audit-alert audit-alert-success">
          <span>✓</span>
          {message}
        </div>
      )}

      {loading ? (
        <div className="audit-loading">
          <div className="audit-loader"></div>
          <p>Loading audit information...</p>
        </div>
      ) : (
        <>
          {/* SUMMARY CARDS */}
          <div className="audit-stats">

            <div className="audit-stat-card">
              <div className="audit-stat-icon audit-icon-total">▤</div>
              <div>
                <span>Total Audits</span>
                <strong>{audits.length}</strong>
              </div>
            </div>

            <div className="audit-stat-card">
              <div className="audit-stat-icon audit-icon-tests">✓</div>
              <div>
                <span>Testing Records</span>
                <strong>{totalTests}</strong>
              </div>
            </div>

            <div className="audit-stat-card">
              <div className="audit-stat-icon audit-icon-scope">◎</div>
              <div>
                <span>Audits With Scope</span>
                <strong>{totalScope}</strong>
              </div>
            </div>

          </div>

          {/* CREATE AUDIT FORM */}
          <div className="audit-form-card">

            <div className="audit-section-heading">
              <div className="audit-section-icon">＋</div>

              <div>
                <h2>Create New Audit</h2>
                <p>
                  Define the audit objective, scope and schedule.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="audit-form">

              <div className="audit-form-grid">

                <div className="audit-form-group audit-full-width">
                  <label htmlFor="audit-title">
                    Audit Title <span>*</span>
                  </label>

                  <input
                    id="audit-title"
                    type="text"
                    placeholder="e.g. ISO 27001 Internal Audit - December 2026"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={150}
                    required
                  />

                  <small>
                    Enter a clear and identifiable audit name.
                  </small>
                </div>

                <div className="audit-form-group audit-full-width">
                  <label htmlFor="audit-scope">
                    Audit Scope
                  </label>

                  <textarea
                    id="audit-scope"
                    rows={4}
                    placeholder="Describe the controls, departments, systems or processes included in this audit..."
                    value={scope}
                    onChange={(e) => setScope(e.target.value)}
                    maxLength={2000}
                  />

                  <small>
                    {scope.length}/2000 characters
                  </small>
                </div>

                <div className="audit-form-group">
                  <label htmlFor="audit-start-date">
                    Start Date
                  </label>

                  <input
                    id="audit-start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>

                <div className="audit-form-group">
                  <label htmlFor="audit-end-date">
                    End Date
                  </label>

                  <input
                    id="audit-end-date"
                    type="date"
                    value={endDate}
                    min={startDate || undefined}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>

              </div>

              <div className="audit-form-footer">
                <p>* Required fields</p>

                <button
                  type="submit"
                  className="audit-submit-button"
                  disabled={submitting}
                >
                  {submitting ? "Creating Audit..." : (
                    <>
                      <span>＋</span>
                      Create Audit
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>

          {/* AUDIT RECORDS */}
          <div className="audit-list-card">

            <div className="audit-list-header">
              <div>
                <h2>Audit Records</h2>
                <p>
                  View and track your organization's audit activities.
                </p>
              </div>

              <span className="audit-record-badge">
                {filteredAudits.length} Records
              </span>
            </div>

            {/* SEARCH */}
            <div className="audit-table-toolbar">
              <div className="audit-search">
                <span>⌕</span>

                <input
                  type="text"
                  placeholder="Search audit, scope, auditor or status..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* TABLE */}
            <div className="audit-table-scroll">
              <table className="audit-table">

                <thead>
                  <tr>
                    <th>AUDIT TITLE</th>
                    <th>SCOPE</th>
                    <th>AUDITOR</th>
                    <th>STATUS</th>
                    <th>TESTS</th>
                    <th>START DATE</th>
                    <th>END DATE</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAudits.map((audit) => (
                    <tr key={audit.id}>

                      <td>
                        <div className="audit-title-cell">
                          <span className="audit-row-icon">▤</span>
                          <strong>{audit.title}</strong>
                        </div>
                      </td>

                      <td>
                        <span className="audit-scope-cell">
                          {audit.scope || "Not specified"}
                        </span>
                      </td>

                      <td>
                        <span className="audit-auditor-cell">
                          {audit.auditor?.name || "N/A"}
                        </span>
                      </td>

                      <td>
                        <span className={`audit-status-badge ${getStatusClass(audit.status)}`}>
                          {formatStatus(audit.status)}
                        </span>
                      </td>

                      <td>
                        <span className="audit-test-count">
                          {audit._count?.tests ?? 0}
                        </span>
                      </td>

                      <td>
                        <span className="audit-date-cell">
                          {formatDate(audit.startDate)}
                        </span>
                      </td>

                      <td>
                        <span className="audit-date-cell">
                          {formatDate(audit.endDate)}
                        </span>
                      </td>

                    </tr>
                  ))}

                  {filteredAudits.length === 0 && (
                    <tr>
                      <td colSpan="7">
                        <div className="audit-empty-state">
                          <span>▤</span>
                          <strong>No audit records found</strong>
                          <p>
                            Create an audit or try a different search.
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>

            <div className="audit-table-footer">
              Showing {filteredAudits.length} of {audits.length} audit records
            </div>

          </div>
        </>
      )}
    </section>
  );
}

export default AuditFunction;
