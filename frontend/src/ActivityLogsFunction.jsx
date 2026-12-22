
import { useEffect, useMemo, useState } from "react";

function ActivityLogsFunction() {
  const [logs, setLogs] = useState([]);
  const [action, setAction] = useState("");
  const [entityType, setEntityType] = useState("");
  const [userId, setUserId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getAuthHeaders = () => ({
    Authorization: `Bearer ${sessionStorage.getItem("grc_token")}`
  });

  const fetchLogs = async (filters = null) => {
    try {
      setLoading(true);
      setError("");

      const selected = filters || {
        action,
        entityType,
        userId,
        startDate,
        endDate
      };

      const params = new URLSearchParams();

      Object.entries(selected).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/activity-logs?${params.toString()}`,
        {
          headers: getAuthHeaders()
        }
      );

      if (!response.ok) {
        throw new Error("Unable to fetch activity logs. Please login again.");
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Unable to load activity logs");
      }

      setLogs(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    fetchLogs();
  };

  const clearFilters = () => {
    setAction("");
    setEntityType("");
    setUserId("");
    setStartDate("");
    setEndDate("");

    fetchLogs({
      action: "",
      entityType: "",
      userId: "",
      startDate: "",
      endDate: ""
    });
  };

  const stats = useMemo(() => ({
    total: logs.length,
    evidenceUploaded: logs.filter(
      (log) => log.action === "EVIDENCE_UPLOADED"
    ).length,
    evidenceTested: logs.filter(
      (log) => log.action === "EVIDENCE_TESTED"
    ).length,
    auditsCreated: logs.filter(
      (log) => log.action === "AUDIT_CREATED"
    ).length
  }), [logs]);

  const formatAction = (value) =>
    value?.replaceAll("_", " ") || "Unknown";

  const formatDate = (value) => {
    if (!value) return "N/A";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "N/A"
      : date.toLocaleString();
  };

  return (
    <section className="activity-page">

      <div className="activity-heading">
        <div>
          <span className="activity-eyebrow">SYSTEM MONITORING</span>
          <h1>Activity Logs</h1>
          <p>
            Monitor and track activities performed across the GRC system.
          </p>
        </div>

        <div className="activity-count-card">
          <div className="activity-count-icon">↗</div>
          <div>
            <strong>{stats.total}</strong>
            <span>Activity Records</span>
          </div>
        </div>
      </div>

      <div className="activity-stats">

        <div className="activity-stat-card">
          <div className="activity-stat-icon activity-icon-total">◷</div>
          <div>
            <span>Total Activities</span>
            <strong>{stats.total}</strong>
          </div>
        </div>

        <div className="activity-stat-card">
          <div className="activity-stat-icon activity-icon-upload">↑</div>
          <div>
            <span>Evidence Uploaded</span>
            <strong>{stats.evidenceUploaded}</strong>
          </div>
        </div>

        <div className="activity-stat-card">
          <div className="activity-stat-icon activity-icon-testing">✓</div>
          <div>
            <span>Evidence Tested</span>
            <strong>{stats.evidenceTested}</strong>
          </div>
        </div>

        <div className="activity-stat-card">
          <div className="activity-stat-icon activity-icon-audit">▤</div>
          <div>
            <span>Audits Created</span>
            <strong>{stats.auditsCreated}</strong>
          </div>
        </div>

      </div>

      <div className="activity-filter-card">

        <div className="activity-section-heading">
          <div>
            <h2>Filter Activity Logs</h2>
            <p>Find specific activities using the filters below.</p>
          </div>
          <span className="activity-filter-icon">⚙</span>
        </div>

        <form onSubmit={handleFilter}>

          <div className="activity-filter-grid">

            <div className="activity-field">
              <label>Action</label>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value)}
              >
                <option value="">All Actions</option>
                <option value="EVIDENCE_UPLOADED">Evidence Uploaded</option>
                <option value="EVIDENCE_TESTED">Evidence Tested</option>
                <option value="AUDIT_CREATED">Audit Created</option>
              </select>
            </div>

            <div className="activity-field">
              <label>Entity Type</label>
              <select
                value={entityType}
                onChange={(e) => setEntityType(e.target.value)}
              >
                <option value="">All Entities</option>
                <option value="Evidence">Evidence</option>
                <option value="EvidenceTest">Evidence Test</option>
                <option value="Audit">Audit</option>
              </select>
            </div>

            <div className="activity-field">
              <label>User ID</label>
              <input
                type="text"
                placeholder="Enter user ID"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
              />
            </div>

            <div className="activity-field">
              <label>Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="activity-field">
              <label>End Date</label>
              <input
                type="date"
                min={startDate || undefined}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

          </div>

          <div className="activity-filter-actions">
            <button type="submit" disabled={loading}>
              {loading ? "Applying..." : "Apply Filters"}
            </button>

            <button
              type="button"
              className="activity-clear-button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>

        </form>
      </div>

      <div className="activity-list-card">

        <div className="activity-list-header">
          <div>
            <h2>System Activity History</h2>
            <p>Recent recorded actions and system events.</p>
          </div>

          <span className="activity-record-badge">
            {logs.length} Records
          </span>
        </div>

        {error && (
          <div className="activity-alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="activity-loading">
            <span className="activity-loader"></span>
            <p>Loading activity records...</p>
          </div>
        ) : !error ? (

          <div className="activity-table-scroll">
            <table className="activity-table">

              <thead>
                <tr>
                  <th>Action</th>
                  <th>Entity Type</th>
                  <th>Entity ID</th>
                  <th>User</th>
                  <th>Details</th>
                  <th>Date & Time</th>
                </tr>
              </thead>

              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <span className={`activity-action-badge activity-action-${log.action?.toLowerCase()}`}>
                        {formatAction(log.action)}
                      </span>
                    </td>

                    <td>{log.entityType || "N/A"}</td>

                    <td>
                      <span className="activity-entity-id">
                        {log.entityId || "N/A"}
                      </span>
                    </td>

                    <td>{log.user?.name || log.userId || "N/A"}</td>

                    <td className="activity-details">
                      {log.details || "N/A"}
                    </td>

                    <td className="activity-date">
                      {formatDate(log.createdAt)}
                    </td>
                  </tr>
                ))}

                {logs.length === 0 && (
                  <tr>
                    <td colSpan="6">
                      <div className="activity-empty">
                        <span>◷</span>
                        <strong>No activity records found</strong>
                        <p>Try changing or clearing your filters.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>

        ) : null}

        <div className="activity-table-footer">
          Showing {logs.length} activity records
        </div>

      </div>

    </section>
  );
}

export default ActivityLogsFunction;
