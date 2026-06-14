export function Panel({ children, className = "", accent = false }) {
  return <section className={`panel ${accent ? "panel-accent" : ""} ${className}`}>{children}</section>;
}

export function SectionHeader({ eyebrow, title, description, action }) {
  return (
    <div className="section-head">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function MetricCard({ label, value, detail, tone = "blue" }) {
  return (
    <div className={`metric-card tone-${tone}`}>
      <span className="metric-label">{label}</span>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </div>
  );
}

export function StatusBadge({ status }) {
  const key = String(status || "Unknown").toLowerCase().replace(/\s+/g, "-");
  return <span className={`status-badge status-${key}`}>{status}</span>;
}

export function ProgressBar({ value, tone = "green" }) {
  return (
    <div className="progress-track" aria-label={`${value}%`}>
      <span className={`progress-fill tone-${tone}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function BarChart({ data, tone = "green" }) {
  const max = Math.max(...data.map((item) => item.value), 1);
  return (
    <div className="bar-chart">
      {data.map((item) => (
        <div className="bar-item" key={item.label}>
          <div className="bar-column">
            <span className={`bar-fill tone-${tone}`} style={{ height: `${(item.value / max) * 100}%` }} />
          </div>
          <small>{item.label}</small>
        </div>
      ))}
    </div>
  );
}

export function LineChart({ data }) {
  const max = Math.max(...data.map((item) => item.value), 1);
  const points = data
    .map((item, index) => {
      const x = (index / Math.max(1, data.length - 1)) * 100;
      const y = 100 - (item.value / max) * 86 - 7;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="line-chart">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Trend chart">
        <polyline points={points} />
      </svg>
      <div className="chart-axis">
        {data.map((item) => <small key={item.label}>{item.label}</small>)}
      </div>
    </div>
  );
}

export function DonutChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.value, 0) || 1;
  let offset = 25;
  const colors = ["#38bdf8", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6", "#64748b"];

  return (
    <div className="donut-layout">
      <svg className="donut" viewBox="0 0 42 42">
        <circle cx="21" cy="21" r="15.9" />
        {data.map((item, index) => {
          const size = (item.value / total) * 100;
          const circle = (
            <circle
              key={item.label}
              cx="21"
              cy="21"
              r="15.9"
              stroke={colors[index % colors.length]}
              strokeDasharray={`${size} ${100 - size}`}
              strokeDashoffset={offset}
            />
          );
          offset -= size;
          return circle;
        })}
      </svg>
      <div className="legend">
        {data.map((item, index) => (
          <span key={item.label}>
            <i style={{ background: colors[index % colors.length] }} />
            {item.label} <strong>{item.value}%</strong>
          </span>
        ))}
      </div>
    </div>
  );
}

export function LoadingState({ label = "Loading research workspace" }) {
  return (
    <div className="loading-state">
      <span />
      <p>{label}</p>
    </div>
  );
}

export function EmptyState({ title, description }) {
  return (
    <div className="empty-state">
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  );
}
