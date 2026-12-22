
import { useEffect, useMemo, useState } from "react";

function AuditReportsFunction() {
  const [audits, setAudits] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState("");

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
        throw new Error(result.message || "Unable to load audit reports.");
      }

      setAudits(result.data || []);
    } catch (err) {
      setError(err.message || "Unable to fetch audit reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAudits();
  }, []);

  // DOWNLOAD PDF REPORT
  const downloadReport = async (auditId, auditTitle) => {
    try {
      setError("");
      setDownloadingId(auditId);

      const response = await fetch(
        `${API_URL}/reports/${auditId}/pdf`,
        {
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to download audit report.");
      }

      const blob = await response.blob();
      const fileUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = `${auditTitle.replace(/[^a-z0-9]/gi, "_")}_Report.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(fileUrl);
      }, 1000);

    } catch (err) {
      setError(err.message || "Report download failed.");
    } finally {
      setDownloadingId("");
    }
  };

  // SUMMARY
  const totalTests = audits.reduce(
    (total, audit) => total + (audit._count?.tests ?? 0),
    0
  );

  const completedAudits = audits.filter(
    (audit) => (audit.status || "").toLowerCase().includes("complete")
  ).length;

  // SEARCH
  const filteredAudits = useMemo(() => {
    const searchText = search.toLowerCase();

    return audits.filter((audit) => (
      (audit.title || "").toLowerCase().includes(searchText) ||
      (audit.auditor?.name || "").toLowerCase().includes(searchText) ||
      (audit.status || "").toLowerCase().includes(searchText)
    ));
  }, [audits, search]);

  // STATUS
  const getStatusClass = (status) => {
    const normalized = (status || "").toLowerCase();

    if (normalized.includes("complete")) return "reports-status-completed";
    if (normalized.includes("progress")) return "reports-status-progress";
    if (normalized.includes("planned")) return "reports-status-planned";
    if (normalized.includes("cancel")) return "reports-status-cancelled";

    return "reports-status-default";
  };

  const formatStatus = (status) => {
    return status ? status.replaceAll("_", " ") : "N/A";
  };

  return (
    <section className="reports-page">

      {/* PAGE HEADER */}
      <div className="reports-heading">
        <div>
          <span className="reports-eyebrow">
            ISO 27001:2022 / REPORTING
          </span>

          <h1>Audit Reports</h1>

          <p>
            Generate, review and download internal audit reports.
          </p>
        </div>

        <div className="reports-count-card">
          <div className="reports-count-icon">▤</div>
          <div>
            <strong>{audits.length}</strong>
            <span>Available Reports</span>
          </div>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="reports-alert">
          <span>!</span>
          {error}
        </div>
      )}

      {loading ? (
        <div className="reports-loading">
          <div className="reports-loader"></div>
          <p>Loading audit reports...</p>
        </div>
      ) : (
        <>
          {/* SUMMARY */}
          <div className="reports-stats">

            <div className="reports-stat-card">
              <div className="reports-stat-icon reports-icon-total">
                ▤
              </div>
              <div>
                <span>Total Reports</span>
                <strong>{audits.length}</strong>
              </div>
            </div>

            <div className="reports-stat-card">
              <div className="reports-stat-icon reports-icon-completed">
                ✓
              </div>
              <div>
                <span>Completed Audits</span>
                <strong>{completedAudits}</strong>
              </div>
            </div>

            <div className="reports-stat-card">
              <div className="reports-stat-icon reports-icon-tests">
                ◷
              </div>
              <div>
                <span>Total Testing Records</span>
                <strong>{totalTests}</strong>
              </div>
            </div>

          </div>

          {/* REPORTS TABLE */}
          <div className="reports-list-card">

            <div className="reports-list-header">
              <div>
                <h2>Available Audit Reports</h2>
                <p>
                  Select an audit to generate its downloadable PDF report.
                </p>
              </div>

              <span className="reports-record-badge">
                {filteredAudits.length} Records
              </span>
            </div>

            {/* SEARCH */}
            <div className="reports-toolbar">
              <div className="reports-search">
                <span>⌕</span>

                <input
                  type="text"
                  placeholder="Search audit, auditor or status..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* TABLE */}
            <div className="reports-table-scroll">
              <table className="reports-table">

                <thead>
                  <tr>
                    <th>AUDIT TITLE</th>
                    <th>AUDITOR</th>
                    <th>STATUS</th>
                    <th>TESTING RECORDS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAudits.map((audit) => (
                    <tr key={audit.id}>

                      <td>
                        <div className="reports-title-cell">
                          <span className="reports-file-icon">PDF</span>
                          <strong>{audit.title}</strong>
                        </div>
                      </td>

                      <td>
                        <span className="reports-auditor">
                          {audit.auditor?.name || "N/A"}
                        </span>
                      </td>

                      <td>
                        <span className={`reports-status-badge ${getStatusClass(audit.status)}`}>
                          {formatStatus(audit.status)}
                        </span>
                      </td>

                      <td>
                        <span className="reports-test-count">
                          {audit._count?.tests ?? 0}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="reports-download-button"
                          disabled={downloadingId === audit.id}
                          onClick={() => downloadReport(audit.id, audit.title)}
                        >
                          {downloadingId === audit.id ? (
                            <>
                              <span className="reports-button-loader"></span>
                              Downloading...
                            </>
                          ) : (
                            <>
                              <span>↓</span>
                              Download PDF
                            </>
                          )}
                        </button>
                      </td>

                    </tr>
                  ))}

                  {filteredAudits.length === 0 && (
                    <tr>
                      <td colSpan="5">
                        <div className="reports-empty-state">
                          <span>▤</span>
                          <strong>No audit reports found</strong>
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

            <div className="reports-table-footer">
              Showing {filteredAudits.length} of {audits.length} audit reports
            </div>

          </div>
        </>
      )}
    </section>
  );
}

export default AuditReportsFunction;
