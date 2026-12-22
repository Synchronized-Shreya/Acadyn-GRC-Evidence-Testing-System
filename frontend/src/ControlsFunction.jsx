
import { useEffect, useMemo, useState } from "react";

function Controls() {
  const [controls, setControls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [domain, setDomain] = useState("All");
  const [updatingId, setUpdatingId] = useState(null);

  const getAuthHeaders = () => ({
    Authorization: `Bearer ${sessionStorage.getItem("grc_token")}`,
  });

  useEffect(() => {
    const fetchControls = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/controls`,
          { headers: getAuthHeaders() }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to fetch controls");
        }

        setControls(result.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchControls();
  }, []);

  const updateStatus = async (controlId, newStatus) => {
    try {
      setUpdatingId(controlId);
      setError("");

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/controls/${controlId}/status`,
        {
          method: "PATCH",
          headers: {
            ...getAuthHeaders(),
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update status");
      }

      setControls((previous) =>
        previous.map((control) =>
          control.id === controlId
            ? {
                ...control,
                implementationStatus: result.data.implementationStatus,
              }
            : control
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredControls = useMemo(() => {
    return controls.filter((control) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        control.controlNumber?.toLowerCase().includes(searchText) ||
        control.title?.toLowerCase().includes(searchText);

      const matchesDomain =
        domain === "All" || control.domain === domain;

      return matchesSearch && matchesDomain;
    });
  }, [controls, search, domain]);

  return (
    <section className="controls-page">
      <div className="controls-heading">
        <div>
          <span className="controls-eyebrow">
            ISO 27001:2022 / COMPLIANCE
          </span>

          <h1>Compliance Management</h1>

          <p>
            Monitor and manage your Annex A security controls.
          </p>
        </div>

        <div
          className="control-count"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "9px",
            whiteSpace: "nowrap",
          }}
        >
          <strong>{controls.length}</strong>
          <span>Total Controls</span>
        </div>
      </div>

      <div className="controls-toolbar">
        <div className="controls-search">
          <span>⌕</span>

          <input
            type="text"
            placeholder="Search by control number or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="domain-filter"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
        >
          <option value="All">All Domains</option>
          <option value="Organizational">Organizational</option>
          <option value="People">People</option>
          <option value="Physical">Physical</option>
          <option value="Technological">Technological</option>
        </select>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {loading ? (
        <div className="controls-message">
          Loading security controls...
        </div>
      ) : (
        <div className="controls-table-card">
          <div
            className="controls-table-top"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "14px",
              padding: "22px 24px",
            }}
          >
            <div>
              <h2
                style={{
                  color: "#eaf2ff",
                  fontSize: "21px",
                  fontWeight: 700,
                  margin: "0 0 8px",
                  lineHeight: 1.4,
                }}
              >
                Security Controls
              </h2>

              <p
                style={{
                  color: "#9aacc7",
                  fontSize: "13px",
                  margin: 0,
                }}
              >
                ISO/IEC 27001:2022 Annex A
              </p>
            </div>

            <span
              className="results-count"
              style={{
                color: "#9fb5d5",
                fontSize: "13px",
                whiteSpace: "nowrap",
              }}
            >
              Showing {filteredControls.length} of {controls.length} controls
            </span>
          </div>

          <div className="controls-table-scroll">
            <table
              className="controls-table"
              style={{
                width: "100%",
                minWidth: "760px",
                tableLayout: "fixed",
              }}
            >
              <colgroup>
                <col style={{ width: "13%" }} />
                <col style={{ width: "43%" }} />
                <col style={{ width: "19%" }} />
                <col style={{ width: "25%" }} />
              </colgroup>

              <thead>
                <tr>
                  <th>CONTROL ID</th>
                  <th>CONTROL TITLE</th>
                  <th>DOMAIN</th>
                  <th>IMPLEMENTATION STATUS</th>
                </tr>
              </thead>

              <tbody>
                {filteredControls.map((control) => (
                  <tr key={control.id}>
                    <td>
                      <span className="control-number">
                        {control.controlNumber}
                      </span>
                    </td>

                    <td>
                      <span className="control-title">
                        {control.title}
                      </span>
                    </td>

                    <td>
                      <span className="domain-tag">
                        {control.domain}
                      </span>
                    </td>

                    <td>
                      <select
                        className={`status-select status-${control.implementationStatus?.toLowerCase()}`}
                        value={control.implementationStatus}
                        disabled={updatingId === control.id}
                        onChange={(e) =>
                          updateStatus(control.id, e.target.value)
                        }
                      >
                        <option value="NOT_ASSESSED">
                          Not Assessed
                        </option>

                        <option value="IMPLEMENTED">
                          Implemented
                        </option>

                        <option value="PARTIALLY_IMPLEMENTED">
                          Partially Implemented
                        </option>

                        <option value="NOT_IMPLEMENTED">
                          Not Implemented
                        </option>
                      </select>

                      {updatingId === control.id && (
                        <small className="updating-text">
                          Saving...
                        </small>
                      )}
                    </td>
                  </tr>
                ))}

                {filteredControls.length === 0 && (
                  <tr>
                    <td colSpan="4" className="empty-controls">
                      No matching controls found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

export default Controls;
