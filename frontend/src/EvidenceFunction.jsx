
import { useEffect, useMemo, useRef, useState } from "react";

function EvidenceFunction() {
  const [controls, setControls] = useState([]);
  const [evidence, setEvidence] = useState([]);
  const [controlId, setControlId] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fileInputRef = useRef(null);

  const API_URL = import.meta.env.VITE_API_URL;

  const getAuthHeaders = () => ({
    Authorization: `Bearer ${sessionStorage.getItem("grc_token")}`,
  });

  // FETCH CONTROLS AND EVIDENCE
  const fetchData = async (showLoader = false) => {
    try {
      if (showLoader) setLoading(true);

      setError("");

      const headers = getAuthHeaders();

      const [controlsResponse, evidenceResponse] = await Promise.all([
        fetch(`${API_URL}/controls`, { headers }),
        fetch(`${API_URL}/evidence`, { headers }),
      ]);

      const controlsResult = await controlsResponse.json();
      const evidenceResult = await evidenceResponse.json();

      if (
        !controlsResponse.ok ||
        !evidenceResponse.ok ||
        !controlsResult.success ||
        !evidenceResult.success
      ) {
        throw new Error(
          controlsResult.message ||
          evidenceResult.message ||
          "Unable to load evidence data."
        );
      }

      setControls(controlsResult.data || []);
      setEvidence(evidenceResult.data || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(true);
  }, []);

  // UPLOAD EVIDENCE
  const handleUpload = async (e) => {
    e.preventDefault();

    if (!controlId || !file) {
      setError("Please select an ISO control and an evidence file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must not exceed 10 MB.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const formData = new FormData();

      formData.append("evidence", file);
      formData.append("controlId", controlId);
      formData.append("description", description);

      const response = await fetch(`${API_URL}/evidence/upload`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Evidence upload failed.");
      }

      setMessage("Evidence uploaded successfully!");

      setControlId("");
      setDescription("");
      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchData();
    } catch (err) {
      setError(err.message || "Unable to upload evidence.");
    } finally {
      setUploading(false);
    }
  };

  // DOWNLOAD EVIDENCE PDF REPORT
  const handleDownloadReport = async (item) => {
    try {
      setDownloadingId(item.id);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/evidence/${item.id}/pdf`,
        {
          method: "GET",
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        let errorMessage = "Unable to generate evidence PDF report.";

        try {
          const result = await response.json();
          errorMessage = result.message || errorMessage;
        } catch {
          // Keep default error message.
        }

        throw new Error(errorMessage);
      }

      const blob = await response.blob();

      if (!blob.size) {
        throw new Error("Generated PDF is empty.");
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `Evidence_Report_${item.id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

      setMessage("Evidence PDF report downloaded successfully!");
    } catch (err) {
      setError(err.message || "Unable to download evidence report.");
    } finally {
      setDownloadingId("");
    }
  };

  // FILTER EVIDENCE
  const filteredEvidence = useMemo(() => {
    const searchText = search.toLowerCase();

    return evidence.filter((item) => {
      const fileName = (item.originalName || "").toLowerCase();

      const controlNumber = (
        item.control?.controlNumber || ""
      ).toLowerCase();

      const uploader = (
        item.uploadedBy?.name || ""
      ).toLowerCase();

      return (
        fileName.includes(searchText) ||
        controlNumber.includes(searchText) ||
        uploader.includes(searchText)
      );
    });
  }, [evidence, search]);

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

  const formatStatus = (status) => {
    if (!status) return "Uploaded";

    return status
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  return (
    <section className="evidence-page">

      {/* PAGE HEADER */}
      <div className="evidence-heading">
        <div>
          <span className="evidence-eyebrow">
            ISO 27001:2022 / EVIDENCE
          </span>

          <h1>Evidence Management</h1>

          <p>
            Collect, organize and manage compliance evidence
            linked to your Annex A security controls.
          </p>
        </div>

        <div className="evidence-count-card">
          <span className="evidence-count-icon">▤</span>

          <div>
            <strong>{evidence.length}</strong>
            <span>Total Evidence Records</span>
          </div>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="evidence-alert evidence-alert-error">
          <span>!</span>
          {error}
        </div>
      )}

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="evidence-alert evidence-alert-success">
          <span>✓</span>
          {message}
        </div>
      )}

      {loading ? (
        <div className="evidence-loading">
          <div className="evidence-loader"></div>
          <p>Loading evidence records...</p>
        </div>
      ) : (
        <>
          {/* UPLOAD SECTION */}
          <div className="evidence-upload-card">

            <div className="evidence-section-heading">
              <div className="evidence-section-icon">
                ↑
              </div>

              <div>
                <h2>Upload New Evidence</h2>
                <p>
                  Attach supporting documents to an ISO 27001 control.
                </p>
              </div>
            </div>

            <form onSubmit={handleUpload} className="evidence-form">

              <div className="evidence-form-grid">

                <div className="evidence-form-group evidence-full-width">
                  <label htmlFor="evidence-control">
                    Select ISO Control
                    <span>*</span>
                  </label>

                  <select
                    id="evidence-control"
                    value={controlId}
                    onChange={(e) => setControlId(e.target.value)}
                    required
                  >
                    <option value="">Choose an ISO 27001 control</option>

                    {controls.map((control) => (
                      <option key={control.id} value={control.id}>
                        {control.controlNumber} - {control.title}
                      </option>
                    ))}
                  </select>

                  <small>
                    Select the control this evidence supports.
                  </small>
                </div>

                <div className="evidence-form-group">
                  <label htmlFor="evidence-file">
                    Evidence Document
                    <span>*</span>
                  </label>

                  <div className="evidence-file-box">
                    <input
                      ref={fileInputRef}
                      id="evidence-file"
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx"
                      onChange={(e) =>
                        setFile(e.target.files?.[0] || null)
                      }
                      required
                    />

                    <small>
                      PDF, Images, Word or Excel · Maximum 10 MB
                    </small>
                  </div>
                </div>

                <div className="evidence-form-group">
                  <label htmlFor="evidence-description">
                    Evidence Description
                  </label>

                  <textarea
                    id="evidence-description"
                    placeholder="Describe the purpose of this evidence..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    maxLength={1000}
                  />

                  <small>
                    {description.length}/1000 characters
                  </small>
                </div>

              </div>

              {file && (
                <div className="evidence-selected-file">
                  <span>▤</span>

                  <div>
                    <strong>{file.name}</strong>
                    <small>
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </small>
                  </div>

                  <button
                    type="button"
                    className="evidence-remove-file"
                    onClick={() => {
                      setFile(null);

                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}

              <div className="evidence-form-footer">
                <p>* Required fields</p>

                <button
                  type="submit"
                  className="evidence-upload-button"
                  disabled={uploading}
                >
                  {uploading ? (
                    "Uploading Evidence..."
                  ) : (
                    <>
                      <span>↑</span>
                      Upload Evidence
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>

          {/* EVIDENCE TABLE */}
          <div className="evidence-list-card">

            <div className="evidence-list-header">
              <div>
                <h2>Uploaded Evidence</h2>
                <p>
                  Review documents submitted to your compliance workspace.
                </p>
              </div>

              <span className="evidence-total-badge">
                {filteredEvidence.length} Records
              </span>
            </div>

            {/* SEARCH */}
            <div className="evidence-table-toolbar">
              <div className="evidence-search">
                <span>⌕</span>

                <input
                  type="text"
                  placeholder="Search file, control or uploader..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* TABLE */}
            <div className="evidence-table-scroll">
              <table className="evidence-table">

                <thead>
                  <tr>
                    <th>DOCUMENT</th>
                    <th>ISO CONTROL</th>
                    <th>UPLOADED BY</th>
                    <th>STATUS</th>
                    <th>UPLOAD DATE</th>
                    <th>REPORT</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEvidence.map((item) => (
                    <tr key={item.id}>

                      <td>
                        <div className="evidence-document-cell">
                          <div className="evidence-file-icon">
                            ▤
                          </div>

                          <div className="evidence-document-info">
                            <strong>
                              {item.originalName || "Untitled document"}
                            </strong>

                            <small>
                              {item.description || "No description provided"}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="evidence-control-tag">
                          {item.control?.controlNumber || "N/A"}
                        </span>
                      </td>

                      <td>
                        <span className="evidence-uploader">
                          {item.uploadedBy?.name || "N/A"}
                        </span>
                      </td>

                      <td>
                        <span className="evidence-status-badge">
                          {formatStatus(item.status)}
                        </span>
                      </td>

                      <td>
                        <span className="evidence-date">
                          {formatDate(item.createdAt)}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="evidence-report-button"
                          onClick={() => handleDownloadReport(item)}
                          disabled={downloadingId === item.id}
                          title="Download Evidence PDF Report"
                        >
                          {downloadingId === item.id ? (
                            "Generating..."
                          ) : (
                            <>
                              <span>↓</span>
                              PDF Report
                            </>
                          )}
                        </button>
                      </td>

                    </tr>
                  ))}

                  {filteredEvidence.length === 0 && (
                    <tr>
                      <td colSpan="6">
                        <div className="evidence-empty-state">
                          <span>▤</span>

                          <strong>
                            No evidence records found
                          </strong>

                          <p>
                            Upload a document or try a different search.
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>
            </div>

            <div className="evidence-table-footer">
              Showing {filteredEvidence.length} of {evidence.length} evidence records
            </div>

          </div>
        </>
      )}
    </section>
  );
}

export default EvidenceFunction;
