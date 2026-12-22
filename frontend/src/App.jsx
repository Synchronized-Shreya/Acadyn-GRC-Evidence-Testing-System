
import { useEffect, useState } from "react";
import "./App.css";

import LoginFunction from "./LoginFunction";
import Controls from "./ControlsFunction";
import EvidenceFunction from "./EvidenceFunction";
import EvidenceTestingFunction from "./EvidenceTestingFunction";
import AuditFunction from "./AuditFunction";
import AuditReportsFunction from "./AuditReportsFunction";
import ActivityLogsFunction from "./ActivityLogsFunction";

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");

  // VERIFY EXISTING LOGIN SESSION
  useEffect(() => {
    const verifySession = async () => {
      const savedToken = sessionStorage.getItem("grc_token");

      if (!savedToken) {
        setAuthLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${savedToken}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Session expired");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error("Unable to verify session");
        }

        setToken(savedToken);
        setUser(result.data);
      } catch {
        sessionStorage.removeItem("grc_token");
        setToken(null);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    verifySession();
  }, []);

  // HANDLE LOGIN
  const handleLogin = (receivedToken, userData) => {
    sessionStorage.setItem("grc_token", receivedToken);
    setToken(receivedToken);
    setUser(userData);
    setError("");
  };

  // HANDLE LOGOUT
  const handleLogout = () => {
    sessionStorage.removeItem("grc_token");
    setToken(null);
    setUser(null);
    setDashboard(null);
    setActivePage("Dashboard");
  };

  // FETCH DASHBOARD DATA
  const fetchDashboard = async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/dashboard`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to fetch dashboard data");
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Dashboard request failed");
      }

      setDashboard(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setDashboard(null);
      setLoading(false);
      return;
    }

    fetchDashboard();
  }, [token]);

  // NAVIGATION
  const menuItems = [
    { name: "Dashboard", icon: "▦" },
    { name: "Compliance Management", icon: "◇" },
    { name: "Evidence Management", icon: "▤" },
    { name: "Evidence Testing", icon: "✓" },
    { name: "Audit Management", icon: "□" },
    { name: "Audit Reports", icon: "▥" },
    { name: "Activity Logs", icon: "◷" },
  ];

  // HELPERS
  const percentage = (value, total) =>
    total > 0 ? Math.round((value / total) * 100) : 0;

  const safeNumber = (value) => Number(value) || 0;

  const getInitial = (name) =>
    name?.trim()?.charAt(0)?.toUpperCase() || "U";

  // LOADING SCREEN
  if (authLoading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner" />
        Verifying your secure session...
      </div>
    );
  }

  // LOGIN SCREEN
  if (!user || !token) {
    return <LoginFunction onLogin={handleLogin} />;
  }

  const controls = dashboard?.controls;
  const evidence = dashboard?.evidence;
  const testing = dashboard?.evidenceTesting;
  const audits = dashboard?.audits;

  const complianceItems = [
    {
      label: "Implemented",
      value: safeNumber(controls?.implemented),
      color: "#16d6b0",
    },
    {
      label: "Partially Implemented",
      value: safeNumber(controls?.partiallyImplemented),
      color: "#ffbd45",
    },
    {
      label: "Not Implemented",
      value: safeNumber(controls?.notImplemented),
      color: "#ff647c",
    },
    {
      label: "Not Assessed",
      value: safeNumber(controls?.notAssessed),
      color: "#428cff",
    },
  ];

  const testingItems = [
    {
      label: "Passed",
      value: safeNumber(testing?.passed),
      color: "#16d6b0",
    },
    {
      label: "Failed",
      value: safeNumber(testing?.failed),
      color: "#ff647c",
    },
    {
      label: "Needs Review",
      value: safeNumber(testing?.needsReview),
      color: "#ffbd45",
    },
  ];

  const makeDonut = (items, total) => {
    let current = 0;

    const segments = items.map((item) => {
      const start = current;
      const amount = total > 0 ? (item.value / total) * 100 : 0;
      current += amount;

      return `${item.color} ${start}% ${current}%`;
    });

    return {
      background:
        total > 0
          ? `conic-gradient(${segments.join(", ")})`
          : "#1b2d4b",
    };
  };

  return (
    <div className="app">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">⬡</div>

          <div>
            <h2>
              ACADYN <span>GRC</span>
            </h2>
            <p>Govern · Comply · Secure</p>
          </div>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.name}
              type="button"
              className={`nav-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.name}</span>

              {activePage === item.name && (
                <span className="nav-indicator" />
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-framework">
          <div className="framework-icon">◈</div>
          <div>
            <strong>ISO 27001:2022</strong>
            <span>Compliance Framework</span>
          </div>
        </div>

        <div className="sidebar-footer">
          <span className="online-dot" />
          GRC Management System
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-page">
            <span className="topbar-eyebrow">
              ACADYN GRC / WORKSPACE
            </span>
            <h2>{activePage}</h2>
          </div>

          <div className="topbar-user">
            <div className="user-avatar">
              {getInitial(user.name)}
            </div>

            <div className="user-details">
              <strong>{user.name}</strong>
              <span>{user.role}</span>
            </div>

            <button
              className="logout-button"
              onClick={handleLogout}
            >
              Logout ↗
            </button>
          </div>
        </header>

        {/* DASHBOARD */}
        {activePage === "Dashboard" && (
          <div className="dashboard-content">
            <section className="dashboard-welcome">
              <div className="welcome-icon">⬡</div>

              <div className="welcome-copy">
                <span className="section-eyebrow">
                  SECURITY & COMPLIANCE OVERVIEW
                </span>

                <h1>
                  Welcome to <span>Acadyn GRC</span>
                </h1>

                <p>
                  ISO 27001:2022 Compliance & Audit Overview
                </p>
              </div>

              <div className="system-status">
                <span className="online-dot" />
                System Online
              </div>
            </section>

            {loading && (
              <div className="dashboard-message">
                <div className="loading-spinner" />
                Loading dashboard information...
              </div>
            )}

            {error && (
              <div className="dashboard-error">
                <strong>Dashboard Error</strong>
                <p>{error}</p>
                <button
                  className="dashboard-link"
                  onClick={fetchDashboard}
                >
                  Try Again
                </button>
              </div>
            )}

            {!loading && dashboard && (
              <>
                {/* STATISTICS */}
                <section className="stats-grid">
                  <div className="stat-card stat-blue">
                    <div className="stat-top">
                      <span>Total Controls</span>
                      <span className="stat-icon">✓</span>
                    </div>
                    <h2>{safeNumber(controls?.total)}</h2>
                    <p>ISO 27001 Annex A controls</p>
                    <span className="stat-decoration">01</span>
                  </div>

                  <div className="stat-card stat-purple">
                    <div className="stat-top">
                      <span>Total Evidence</span>
                      <span className="stat-icon">▰</span>
                    </div>
                    <h2>{safeNumber(evidence?.total)}</h2>
                    <p>Uploaded evidence files</p>
                    <span className="stat-decoration">02</span>
                  </div>

                  <div className="stat-card stat-teal">
                    <div className="stat-top">
                      <span>Evidence Tests</span>
                      <span className="stat-icon">☷</span>
                    </div>
                    <h2>{safeNumber(testing?.total)}</h2>
                    <p>Evidence testing records</p>
                    <span className="stat-decoration">03</span>
                  </div>

                  <div className="stat-card stat-amber">
                    <div className="stat-top">
                      <span>Total Audits</span>
                      <span className="stat-icon">⚖</span>
                    </div>
                    <h2>{safeNumber(audits?.total)}</h2>
                    <p>Audit records</p>
                    <span className="stat-decoration">04</span>
                  </div>
                </section>

                {/* ANALYTICS */}
                <section className="analytics-grid">
                  {/* COMPLIANCE */}
                  <div className="analytics-card">
                    <div className="card-heading">
                      <div>
                        <span className="card-heading-icon blue-icon">
                          ✓
                        </span>
                        <h3>Compliance Status</h3>
                      </div>
                      <span className="card-tag">ANNEX A</span>
                    </div>

                    <div className="chart-content">
                      <div
                        className="donut-chart"
                        style={makeDonut(
                          complianceItems,
                          safeNumber(controls?.total)
                        )}
                      >
                        <div className="donut-inner">
                          <strong>
                            {percentage(
                              safeNumber(controls?.implemented),
                              safeNumber(controls?.total)
                            )}%
                          </strong>
                          <span>Implemented</span>
                        </div>
                      </div>

                      <div className="chart-legend">
                        {complianceItems.map((item) => (
                          <div className="legend-item" key={item.label}>
                            <span
                              className="legend-dot"
                              style={{ background: item.color }}
                            />
                            <span className="legend-label">
                              {item.label}
                            </span>
                            <strong>{item.value}</strong>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="progress-list">
                      {complianceItems.map((item) => (
                        <div className="progress-item" key={item.label}>
                          <div className="progress-label">
                            <span>{item.label}</span>
                            <strong>
                              {percentage(
                                item.value,
                                safeNumber(controls?.total)
                              )}%
                            </strong>
                          </div>

                          <div className="progress-track">
                            <div
                              className="progress-fill"
                              style={{
                                width: `${percentage(
                                  item.value,
                                  safeNumber(controls?.total)
                                )}%`,
                                background: item.color,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* EVIDENCE TESTING */}
                  <div className="analytics-card">
                    <div className="card-heading">
                      <div>
                        <span className="card-heading-icon teal-icon">
                          ✓
                        </span>
                        <h3>Evidence Testing Results</h3>
                      </div>
                      <span className="card-tag">TESTING</span>
                    </div>

                    <div className="chart-content">
                      <div
                        className="donut-chart"
                        style={makeDonut(
                          testingItems,
                          safeNumber(testing?.total)
                        )}
                      >
                        <div className="donut-inner">
                          <strong>
                            {safeNumber(testing?.passed)}
                          </strong>
                          <span>Passed</span>
                        </div>
                      </div>

                      <div className="chart-legend">
                        {testingItems.map((item) => (
                          <div className="legend-item" key={item.label}>
                            <span
                              className="legend-dot"
                              style={{ background: item.color }}
                            />
                            <span className="legend-label">
                              {item.label}
                            </span>
                            <strong>{item.value}</strong>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="progress-list">
                      {testingItems.map((item) => (
                        <div className="progress-item" key={item.label}>
                          <div className="progress-label">
                            <span>{item.label}</span>
                            <strong>
                              {percentage(
                                item.value,
                                safeNumber(testing?.total)
                              )}%
                            </strong>
                          </div>

                          <div className="progress-track">
                            <div
                              className="progress-fill"
                              style={{
                                width: `${percentage(
                                  item.value,
                                  safeNumber(testing?.total)
                                )}%`,
                                background: item.color,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AUDIT OVERVIEW */}
                  <div className="analytics-card audit-card">
                    <div className="card-heading">
                      <div>
                        <span className="card-heading-icon purple-icon">
                          ▥
                        </span>
                        <h3>Audit Overview</h3>
                      </div>
                      <span className="card-tag">AUDITS</span>
                    </div>

                    <div className="audit-stat-list">
                      <div className="audit-stat-row">
                        <span className="audit-stat-icon">▤</span>
                        <span>Total Audits</span>
                        <strong>{safeNumber(audits?.total)}</strong>
                      </div>

                      <div className="audit-stat-row">
                        <span className="audit-stat-icon">◷</span>
                        <span>Planned Audits</span>
                        <strong>{safeNumber(audits?.planned)}</strong>
                      </div>

                      <div className="audit-stat-row">
                        <span className="audit-stat-icon">✓</span>
                        <span>Completed Audits</span>
                        <strong>{safeNumber(audits?.completed)}</strong>
                      </div>
                    </div>

                    <button
                      className="dashboard-link"
                      onClick={() => setActivePage("Audit Management")}
                    >
                      View Audit Management →
                    </button>
                  </div>
                </section>

                {/* QUICK ACCESS */}
                <section className="dashboard-bottom">
                  <div className="activity-placeholder">
                    <span className="section-eyebrow">
                      QUICK ACCESS
                    </span>
                    <h3>Manage Your Compliance Workspace</h3>
                    <p>
                      Navigate to compliance controls, evidence,
                      testing and audit records from one place.
                    </p>

                    <button
                      className="dashboard-link"
                      onClick={() => setActivePage("Compliance Management")}
                    >
                      Explore Compliance Controls →
                    </button>
                  </div>

                  <div className="security-banner">
                    <div className="security-banner-icon">⬡</div>
                    <div>
                      <span className="section-eyebrow">
                        ISO 27001:2022
                      </span>
                      <h3>Secure Your Compliance Journey</h3>
                      <p>
                        Track controls, validate evidence and
                        manage internal audits in Acadyn GRC.
                      </p>
                      <button
                        onClick={() => setActivePage("Evidence Management")}
                      >
                        Manage Evidence →
                      </button>
                    </div>
                  </div>
                </section>
              </>
            )}
          </div>
        )}

        {/* OTHER MODULES */}
        {activePage === "Compliance Management" && <Controls />}

        {activePage === "Evidence Management" && (
          <EvidenceFunction />
        )}

        {activePage === "Evidence Testing" && (
          <EvidenceTestingFunction />
        )}

        {activePage === "Audit Management" && <AuditFunction />}

        {activePage === "Audit Reports" && (
          <AuditReportsFunction />
        )}

        {activePage === "Activity Logs" && (
          <ActivityLogsFunction />
        )}
      </main>
    </div>
  );
}

export default App;
