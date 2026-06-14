import Head from "next/head";
import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import {
  BarChart,
  DonutChart,
  EmptyState,
  LineChart,
  LoadingState,
  MetricCard,
  Panel,
  ProgressBar,
  SectionHeader,
  StatusBadge,
} from "../components/crdn-ui";
import {
  disasterTypes,
  eventFeed,
  growthSeries,
  monthlyTrends,
  observations as seedObservations,
  recoveryTimeline,
  regionCoverage,
  regions,
  severityDistribution,
  severityLevels,
  typeDistribution,
} from "../lib/mockData";

const initialForm = {
  type: "Flood",
  severity: "Moderate",
  latitude: "20.5937",
  longitude: "78.9629",
  region: "Bay of Bengal Coast",
  populationAffected: "1200",
  infrastructureImpact: "Road access degraded",
  waterAvailability: "Restricted",
  powerStatus: "Partial outage",
  description: "",
  timestamp: new Date().toISOString().slice(0, 16),
};

function formatDateTime(value) {
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function computeCompleteness(record) {
  const fields = [
    record.type,
    record.severity,
    record.latitude,
    record.longitude,
    record.region,
    record.populationAffected,
    record.infrastructureImpact,
    record.waterAvailability,
    record.powerStatus,
    record.description,
    record.timestamp,
  ];
  return Math.round((fields.filter(Boolean).length / fields.length) * 100);
}

export default function Home() {
  const [activePage, setActivePage] = useState("home");
  const [theme, setTheme] = useState("dark");
  const [loading, setLoading] = useState(true);
  const [observations, setObservations] = useState(seedObservations);
  const [form, setForm] = useState(initialForm);
  const [savedState, setSavedState] = useState("Idle");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({
    type: "All",
    severity: "All",
    region: "All",
    date: "",
  });
  const [lab, setLab] = useState({
    offlineMode: false,
    latency: 1400,
    packetLoss: 18,
    intermittent: true,
    regionalFailure: false,
    backlog: 42,
  });

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("crdn-theme") || "dark";
    setTheme(savedTheme);
    document.documentElement.dataset.theme = savedTheme;
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const metrics = useMemo(() => {
    const total = observations.length;
    const verified = observations.filter((item) => item.status === "Verified").length;
    const incomplete = observations.filter((item) => item.completeness < 85).length;
    const pending = observations.filter((item) => item.status === "Pending Sync" || item.status === "Local Draft").length;
    const regionsCovered = new Set(observations.map((item) => item.region)).size;
    const avgCompleteness = Math.round(
      observations.reduce((sum, item) => sum + item.completeness, 0) / Math.max(1, total)
    );
    const availability = Math.max(68, Math.round(100 - pending * 4 + avgCompleteness * 0.08));
    const networkHealth = Math.max(28, Math.round(100 - lab.packetLoss - lab.latency / 120 - (lab.offlineMode ? 35 : 0)));

    return { total, verified, incomplete, pending, regionsCovered, avgCompleteness, availability, networkHealth };
  }, [observations, lab]);

  const filteredObservations = useMemo(() => {
    return observations.filter((item) => {
      const textMatch = [item.id, item.type, item.region, item.status, item.description]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase());
      const typeMatch = filters.type === "All" || item.type === filters.type;
      const severityMatch = filters.severity === "All" || item.severity === filters.severity;
      const regionMatch = filters.region === "All" || item.region === filters.region;
      const dateMatch = !filters.date || item.timestamp.slice(0, 10) === filters.date;
      return textMatch && typeMatch && severityMatch && regionMatch && dateMatch;
    });
  }, [observations, query, filters]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("crdn-theme", next);
  }

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setSavedState("Editing");
  }

  function submitObservation(event) {
    event.preventDefault();
    const record = {
      id: `CRDN-OBS-${Math.floor(25000 + Math.random() * 70000)}`,
      type: form.type,
      severity: form.severity,
      region: form.region,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      populationAffected: Number(form.populationAffected || 0),
      infrastructureImpact: form.infrastructureImpact,
      waterAvailability: form.waterAvailability,
      powerStatus: form.powerStatus,
      description: form.description || "Field observation captured locally pending analyst enrichment.",
      status: lab.offlineMode ? "Local Draft" : "Pending Sync",
      timestamp: new Date(form.timestamp).toISOString(),
      completeness: computeCompleteness(form),
    };
    setObservations((prev) => [record, ...prev]);
    setSavedState(lab.offlineMode ? "Saved locally" : "Queued for sync");
    setForm(initialForm);
  }

  function renderHome() {
    return (
      <>
        <section className="hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Offline-first climate intelligence</span>
            <h1>Climate Resilience Data Network</h1>
            <p>Building resilient climate-disaster datasets through offline-first observation systems.</p>
            <div className="hero-actions">
              <button className="btn-primary" onClick={() => setActivePage("collect")}>Create observation</button>
              <button className="btn-secondary" onClick={() => setActivePage("research")}>View research metrics</button>
            </div>
          </div>
          <Panel className="orbital-panel" accent>
            <div className="radar">
              {observations.slice(0, 6).map((item, index) => (
                <span
                  key={item.id}
                  className={`map-dot severity-${item.severity.toLowerCase()}`}
                  style={{ left: `${18 + index * 12}%`, top: `${30 + (index % 3) * 16}%` }}
                />
              ))}
            </div>
            <div className="panel-row">
              <span>Network health</span>
              <strong>{metrics.networkHealth}%</strong>
            </div>
            <ProgressBar value={metrics.networkHealth} tone="blue" />
          </Panel>
        </section>

        <div className="metric-grid five">
          <MetricCard label="Active Observations" value={metrics.total} detail="+12.4% this cycle" tone="blue" />
          <MetricCard label="Regions Covered" value={metrics.regionsCovered} detail="multi-hazard field network" tone="green" />
          <MetricCard label="Pending Synchronizations" value={metrics.pending} detail="offline queue monitored" tone="amber" />
          <MetricCard label="Data Availability Score" value={`${metrics.availability}%`} detail="local-first readiness" tone="green" />
          <MetricCard label="Network Health Score" value={`${metrics.networkHealth}%`} detail="simulated telemetry" tone="red" />
        </div>

        <div className="dashboard-grid">
          <Panel>
            <SectionHeader title="Recent Observations" description="Latest field submissions and validation states." />
            <div className="observation-list">
              {observations.slice(0, 5).map((item) => (
                <article className="observation-item" key={item.id}>
                  <div>
                    <strong>{item.type}</strong>
                    <span>{item.region} - {formatDateTime(item.timestamp)}</span>
                  </div>
                  <StatusBadge status={item.status} />
                </article>
              ))}
            </div>
          </Panel>

          <Panel>
            <SectionHeader title="Climate Event Feed" description="Curated event signals from mock observation streams." />
            <div className="feed-list">
              {eventFeed.map((item) => (
                <article key={`${item.title}-${item.time}`} className="feed-item">
                  <i className={`severity-${item.level.toLowerCase()}`} />
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.region} - {item.time}</span>
                  </div>
                </article>
              ))}
            </div>
          </Panel>

          <Panel>
            <SectionHeader title="System Status" />
            <div className="status-stack">
              {[
                ["Local observation cache", "Operational", 98],
                ["Validation pipeline", "Nominal", 91],
                ["Sync queue", metrics.pending > 3 ? "Backlog" : "Stable", 100 - metrics.pending * 8],
                ["Regional gateway mesh", lab.regionalFailure ? "Degraded" : "Operational", lab.regionalFailure ? 52 : 88],
              ].map(([label, state, value]) => (
                <div key={label}>
                  <div className="panel-row"><span>{label}</span><strong>{state}</strong></div>
                  <ProgressBar value={value} tone={value > 80 ? "green" : "amber"} />
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <SectionHeader title="Dataset Statistics" />
            <DonutChart data={typeDistribution.slice(0, 5)} />
          </Panel>
        </div>
      </>
    );
  }

  function renderCollect() {
    const validation = [
      ["Geolocation", form.latitude && form.longitude],
      ["Impact profile", form.infrastructureImpact && form.populationAffected],
      ["Utility status", form.waterAvailability && form.powerStatus],
      ["Narrative detail", form.description.length > 12],
    ];

    return (
      <div className="page-stack">
        <SectionHeader
          eyebrow="Observation collection"
          title="Field observation workspace"
          description="Capture climate-disaster observations locally with validation feedback and queue awareness."
        />
        <div className="form-grid-layout">
          <Panel>
            <form className="observation-form" onSubmit={submitObservation}>
              <div className="form-two">
                <label>Disaster Type<select name="type" value={form.type} onChange={updateForm}>{disasterTypes.map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>Severity Level<select name="severity" value={form.severity} onChange={updateForm}>{severityLevels.map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>Latitude<input name="latitude" value={form.latitude} onChange={updateForm} inputMode="decimal" /></label>
                <label>Longitude<input name="longitude" value={form.longitude} onChange={updateForm} inputMode="decimal" /></label>
                <label>Region<select name="region" value={form.region} onChange={updateForm}>{regions.map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>Population Affected<input name="populationAffected" value={form.populationAffected} onChange={updateForm} inputMode="numeric" /></label>
                <label>Infrastructure Impact<input name="infrastructureImpact" value={form.infrastructureImpact} onChange={updateForm} /></label>
                <label>Water Availability<input name="waterAvailability" value={form.waterAvailability} onChange={updateForm} /></label>
                <label>Power Status<input name="powerStatus" value={form.powerStatus} onChange={updateForm} /></label>
                <label>Timestamp<input type="datetime-local" name="timestamp" value={form.timestamp} onChange={updateForm} /></label>
              </div>
              <label>Description<textarea name="description" value={form.description} onChange={updateForm} placeholder="Describe observed hazard conditions, exposed assets, uncertainty, and validation notes." /></label>
              <div className="upload-placeholder">
                <strong>Image Upload Placeholder</strong>
                <span>Attach field imagery, sensor screenshots, or situational evidence in a production build.</span>
              </div>
              <button className="btn-primary" type="submit">Save observation locally</button>
            </form>
          </Panel>

          <div className="side-stack">
            <Panel accent>
              <SectionHeader title="Offline Queue Status" />
              <MetricCard label="Queued records" value={metrics.pending} detail={lab.offlineMode ? "Offline mode active" : "Ready to synchronize"} tone="amber" />
              <ProgressBar value={100 - metrics.pending * 8} tone="amber" />
            </Panel>
            <Panel>
              <SectionHeader title="Local Save Status" />
              <div className="save-state">{savedState}</div>
              <p className="muted">Submissions remain in the browser state as mock offline records. No backend or database logic is implemented.</p>
            </Panel>
            <Panel>
              <SectionHeader title="Validation Indicators" />
              <div className="validation-list">
                {validation.map(([label, valid]) => (
                  <span key={label} className={valid ? "valid" : "invalid"}>{label}</span>
                ))}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    );
  }

  function renderExplorer() {
    return (
      <div className="page-stack">
        <SectionHeader eyebrow="Dataset explorer" title="Research dataset browser" description="Search, filter, and inspect climate observation records." />
        <div className="metric-grid four">
          <MetricCard label="Total Observations" value={metrics.total} tone="blue" />
          <MetricCard label="Verified Records" value={metrics.verified} tone="green" />
          <MetricCard label="Incomplete Records" value={metrics.incomplete} tone="amber" />
          <MetricCard label="Sync Status" value={`${Math.round(((metrics.total - metrics.pending) / metrics.total) * 100)}%`} tone="green" />
        </div>
        <Panel>
          <div className="filters">
            <input placeholder="Search observations, regions, status..." value={query} onChange={(event) => setQuery(event.target.value)} />
            <select value={filters.type} onChange={(event) => setFilters((prev) => ({ ...prev, type: event.target.value }))}><option>All</option>{disasterTypes.map((item) => <option key={item}>{item}</option>)}</select>
            <select value={filters.severity} onChange={(event) => setFilters((prev) => ({ ...prev, severity: event.target.value }))}><option>All</option>{severityLevels.map((item) => <option key={item}>{item}</option>)}</select>
            <select value={filters.region} onChange={(event) => setFilters((prev) => ({ ...prev, region: event.target.value }))}><option>All</option>{regions.map((item) => <option key={item}>{item}</option>)}</select>
            <input type="date" value={filters.date} onChange={(event) => setFilters((prev) => ({ ...prev, date: event.target.value }))} />
          </div>
          {filteredObservations.length === 0 ? (
            <EmptyState title="No matching records" description="Adjust filters to expand the dataset view." />
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Observation ID</th><th>Type</th><th>Region</th><th>Severity</th><th>Status</th><th>Timestamp</th></tr></thead>
                <tbody>
                  {filteredObservations.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.type}</td>
                      <td>{item.region}</td>
                      <td><span className={`severity-text severity-${item.severity.toLowerCase()}`}>{item.severity}</span></td>
                      <td><StatusBadge status={item.status} /></td>
                      <td>{formatDateTime(item.timestamp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    );
  }

  function renderAnalytics() {
    return (
      <div className="page-stack">
        <SectionHeader eyebrow="Climate analytics" title="Hazard trends and observation growth" description="Scientific visual summaries built from realistic mock datasets." />
        <div className="analytics-grid">
          <Panel><SectionHeader title="Monthly Disaster Trends" /><BarChart data={monthlyTrends} tone="blue" /></Panel>
          <Panel><SectionHeader title="Observation Growth" /><LineChart data={growthSeries} /></Panel>
          <Panel><SectionHeader title="Disaster Type Distribution" /><DonutChart data={typeDistribution} /></Panel>
          <Panel><SectionHeader title="Severity Distribution" /><DonutChart data={severityDistribution} /></Panel>
          <Panel className="wide"><SectionHeader title="Region Coverage" /><BarChart data={regionCoverage} tone="green" /></Panel>
        </div>
      </div>
    );
  }

  function renderGeo() {
    return (
      <div className="page-stack">
        <SectionHeader eyebrow="Geospatial intelligence" title="Simulated climate event map" description="Observation markers, heat zones, clusters, and region statistics." />
        <div className="geo-grid">
          <Panel className="map-panel" accent>
            <div className="map-canvas">
              <span className="heat heat-a" />
              <span className="heat heat-b" />
              <span className="heat heat-c" />
              {observations.map((item, index) => (
                <button
                  key={item.id}
                  className={`map-marker severity-${item.severity.toLowerCase()}`}
                  style={{ left: `${14 + (index * 13) % 72}%`, top: `${22 + (index * 17) % 58}%` }}
                  title={`${item.type} - ${item.region}`}
                />
              ))}
              <div className="cluster cluster-a">18</div>
              <div className="cluster cluster-b">31</div>
            </div>
          </Panel>
          <div className="side-stack">
            <Panel><SectionHeader title="Layer Controls" /><div className="chip-grid"><span>Observation Markers</span><span>Heatmaps</span><span>Clustered Events</span><span>Regional Risk</span></div></Panel>
            <Panel><SectionHeader title="Region Statistics" />{regionCoverage.map((item) => <div className="panel-row" key={item.label}><span>{item.label}</span><strong>{item.value}%</strong></div>)}</Panel>
          </div>
        </div>
      </div>
    );
  }

  function renderLab() {
    const successRate = Math.max(24, 100 - lab.packetLoss - (lab.offlineMode ? 42 : 0) - (lab.regionalFailure ? 18 : 0));
    const availability = Math.max(30, 96 - lab.backlog / 2 - (lab.offlineMode ? 20 : 0));
    const recovery = Math.round(lab.latency / 900 + lab.packetLoss / 8 + (lab.regionalFailure ? 8 : 3));

    return (
      <div className="page-stack">
        <SectionHeader eyebrow="Resilience lab" title="Failure simulation and recovery analytics" description="Model unreliable network conditions with interactive frontend-only controls." />
        <div className="lab-grid">
          <Panel>
            <div className="control-stack">
              <label className="toggle-row"><span>Offline Mode Toggle</span><input type="checkbox" checked={lab.offlineMode} onChange={(event) => setLab((prev) => ({ ...prev, offlineMode: event.target.checked }))} /></label>
              <label>Network Latency Slider <strong>{lab.latency} ms</strong><input type="range" min="100" max="5000" value={lab.latency} onChange={(event) => setLab((prev) => ({ ...prev, latency: Number(event.target.value) }))} /></label>
              <label>Packet Loss Simulation <strong>{lab.packetLoss}%</strong><input type="range" min="0" max="80" value={lab.packetLoss} onChange={(event) => setLab((prev) => ({ ...prev, packetLoss: Number(event.target.value) }))} /></label>
              <label className="toggle-row"><span>Intermittent Connectivity</span><input type="checkbox" checked={lab.intermittent} onChange={(event) => setLab((prev) => ({ ...prev, intermittent: event.target.checked }))} /></label>
              <label className="toggle-row"><span>Regional Network Failure</span><input type="checkbox" checked={lab.regionalFailure} onChange={(event) => setLab((prev) => ({ ...prev, regionalFailure: event.target.checked }))} /></label>
              <label>Queue Backlog Simulation <strong>{lab.backlog} records</strong><input type="range" min="0" max="160" value={lab.backlog} onChange={(event) => setLab((prev) => ({ ...prev, backlog: Number(event.target.value) }))} /></label>
            </div>
          </Panel>
          <div className="side-stack">
            <MetricCard label="Sync Success Rate" value={`${successRate}%`} tone={successRate > 70 ? "green" : "red"} />
            <MetricCard label="Data Availability" value={`${Math.round(availability)}%`} tone="green" />
            <MetricCard label="Average Recovery" value={`${recovery} min`} tone="amber" />
          </div>
          <Panel className="wide"><SectionHeader title="Failure Recovery Timeline" /><LineChart data={recoveryTimeline.map((item) => ({ ...item, value: Math.max(10, item.value - lab.packetLoss / 3) }))} /></Panel>
        </div>
      </div>
    );
  }

  function renderResearch() {
    const researchMetrics = [
      ["Dataset Completeness", `${metrics.avgCompleteness}%`, "green"],
      ["Data Availability", `${metrics.availability}%`, "green"],
      ["Observation Reliability", "92%", "blue"],
      ["Synchronization Success Rate", `${Math.max(35, 100 - lab.packetLoss - (lab.offlineMode ? 35 : 0))}%`, "amber"],
      ["Average Recovery Time", `${Math.round(lab.latency / 1000 + 4)} min`, "amber"],
      ["Conflict Frequency", "3.8%", "red"],
    ];

    return (
      <div className="page-stack">
        <SectionHeader eyebrow="Research dashboard" title="Climate resilience evidence board" description="High-level metrics for publication-ready analysis and stakeholder review." />
        <div className="metric-grid four">
          <MetricCard label="Climate Risk Index" value="78.4" detail="elevated multi-hazard exposure" tone="red" />
          <MetricCard label="Regional Vulnerability Score" value="64.2" detail="infrastructure weighted" tone="amber" />
          <MetricCard label="Data Quality Score" value={`${metrics.avgCompleteness}%`} detail="field completeness index" tone="green" />
          <MetricCard label="Coverage Score" value="81.7" detail="spatial-temporal density" tone="blue" />
        </div>
        <Panel accent>
          <div className="research-grid">
            {researchMetrics.map(([label, value, tone]) => (
              <div className="research-metric" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
                <ProgressBar value={Number(String(value).replace(/[^0-9.]/g, "")) || 72} tone={tone} />
              </div>
            ))}
          </div>
        </Panel>
        <div className="dashboard-grid">
          <Panel><SectionHeader title="Completeness by Region" /><BarChart data={regionCoverage} tone="green" /></Panel>
          <Panel><SectionHeader title="Reliability Notes" /><p className="large-note">Offline-first capture preserves observations during network failure windows, while validation indicators expose uncertainty before records are promoted into research datasets.</p></Panel>
        </div>
      </div>
    );
  }

  function renderAbout() {
    return (
      <div className="page-stack">
        <SectionHeader eyebrow="About CRDN" title="Research-grade climate observation infrastructure" description="A frontend prototype for resilient climate-disaster data workflows." />
        <div className="about-grid">
          <Panel>
            <span className="eyebrow">Problem</span>
            <h3>Climate disaster datasets often suffer from sparse field observations and unreliable connectivity.</h3>
            <p>Critical evidence can arrive late, incomplete, or fragmented across agencies. Research teams need transparent data quality signals, durable local capture, and confidence that field observations remain usable during disruption.</p>
          </Panel>
          <Panel accent>
            <span className="eyebrow">Solution</span>
            <h3>An offline-first climate observation network designed to improve resilience, data availability, and research quality.</h3>
            <p>CRDN demonstrates how disaster monitoring interfaces can combine local-first collection, validation-aware dataset exploration, geospatial intelligence, and resilience analytics in a premium scientific dashboard.</p>
          </Panel>
        </div>
      </div>
    );
  }

  function renderPage() {
    if (loading) return <LoadingState />;
    if (activePage === "collect") return renderCollect();
    if (activePage === "explorer") return renderExplorer();
    if (activePage === "analytics") return renderAnalytics();
    if (activePage === "geo") return renderGeo();
    if (activePage === "lab") return renderLab();
    if (activePage === "research") return renderResearch();
    if (activePage === "about") return renderAbout();
    return renderHome();
  }

  return (
    <>
      <Head>
        <title>CRDN - Climate Resilience Data Network</title>
        <meta name="description" content="Offline-first climate disaster observation platform frontend." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Navbar activePage={activePage} onNavigate={setActivePage} theme={theme} onThemeToggle={toggleTheme} />
      <main className="app-main">{renderPage()}</main>
    </>
  );
}
