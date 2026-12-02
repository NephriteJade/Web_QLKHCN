import type { TranslationDictionary } from "@src/i18n/translations";
import type { DashboardStats } from "@src/types";

interface OverviewChartsProps {
  stats: DashboardStats;
  t: TranslationDictionary;
}

export function OverviewCharts({ stats, t }: OverviewChartsProps) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "16px",
          flexWrap: "wrap",
        }}
      >
        <select className="select-filter-dropdown" defaultValue="2025-2026">
          <option value="2025-2026">{t.overview.academicYear}: 2025–2026</option>
          <option value="2024-2025">{t.overview.academicYear}: 2024–2025</option>
        </select>
        <select className="select-filter-dropdown" defaultValue="all">
          <option value="all">{t.overview.allUnits}</option>
          <option value="cntt">{t.overview.unitIT}</option>
          <option value="mt">{t.overview.unitEnv}</option>
        </select>
      </div>

      <div className="overview-kpi-row">
        <div className="kpi-stat-card">
          <div className="kpi-stat-label">{t.overview.kpiTopics}</div>
          <div className="kpi-stat-number">{stats.totalTopics}</div>
          <span className="kpi-stat-sub">
            {stats.totalTopics} {t.overview.kpiTopicsSub}
          </span>
        </div>

        <div className="kpi-stat-card">
          <div className="kpi-stat-label">{t.overview.kpiPubs}</div>
          <div className="kpi-stat-number">{stats.totalPublications}</div>
          <span className="kpi-stat-sub">
            {stats.internationalPublications} {t.overview.kpiPubsSub}
          </span>
        </div>

        <div className="kpi-stat-card">
          <div className="kpi-stat-label">{t.overview.kpiAdvising}</div>
          <div className="kpi-stat-number">{stats.totalAdvising}</div>
          <span className="kpi-stat-sub">{t.overview.kpiAdvisingSub}</span>
        </div>

        <div className="kpi-stat-card">
          <div className="kpi-stat-label">{t.overview.kpiConferences}</div>
          <div className="kpi-stat-number">{stats.totalConferences}</div>
          <span className="kpi-stat-sub">
            {stats.internationalConferences} {t.overview.kpiConferencesSub}
          </span>
        </div>
      </div>

      <div className="overview-charts-grid" style={{ marginTop: "18px" }}>
        <div className="overview-chart-card">
          <div className="chart-header">
            <h3 className="chart-title">{t.overview.chartDistTitle}</h3>
            <span style={{ fontSize: 11, color: "#64748b" }}>
              {stats.totalTopics} {t.overview.kpiTopicsSub}
            </span>
          </div>
          <div className="field-dist-list">
            <div className="field-dist-item">
              <div className="field-dist-labels">
                <span>{t.overview.fieldTech}</span>
                <span>18</span>
              </div>
              <div className="field-dist-track">
                <div className="field-dist-bar" style={{ width: "39%" }} />
              </div>
            </div>
            <div className="field-dist-item">
              <div className="field-dist-labels">
                <span>{t.overview.fieldEnv}</span>
                <span>12</span>
              </div>
              <div className="field-dist-track">
                <div className="field-dist-bar" style={{ width: "26%" }} />
              </div>
            </div>
            <div className="field-dist-item">
              <div className="field-dist-labels">
                <span>{t.overview.fieldEcon}</span>
                <span>9</span>
              </div>
              <div className="field-dist-track">
                <div className="field-dist-bar" style={{ width: "20%" }} />
              </div>
            </div>
            <div className="field-dist-item">
              <div className="field-dist-labels">
                <span>{t.overview.fieldSocial}</span>
                <span>7</span>
              </div>
              <div className="field-dist-track">
                <div className="field-dist-bar" style={{ width: "15%" }} />
              </div>
            </div>
          </div>
        </div>

        <div className="overview-chart-card">
          <div className="chart-header">
            <h3 className="chart-title">{t.overview.chartPubTitle}</h3>
            <div className="chart-legend">
              <div>
                <span className="legend-dot" style={{ background: "#7a1a2a" }} />
                <span>{t.overview.international}</span>
              </div>
              <div>
                <span className="legend-dot" style={{ background: "#cbd5e1" }} />
                <span>{t.overview.domestic}</span>
              </div>
            </div>
          </div>
          <div className="bars-container">
            {[
              { label: t.overview.sem1_2324, h1: 75, h2: 30 },
              { label: t.overview.sem2_2324, h1: 85, h2: 35 },
              { label: t.overview.sem1_2425, h1: 100, h2: 50 },
              { label: t.overview.sem2_2425, h1: 115, h2: 55 },
            ].map((bar, i) => (
              <div key={i} className="chart-bar-group">
                <div className="bars-pair">
                  <div
                    className="bar-col"
                    style={{ height: `${bar.h1}px`, backgroundColor: "#7a1a2a" }}
                    title={`${t.overview.international}: ${bar.h1}`}
                  />
                  <div
                    className="bar-col"
                    style={{ height: `${bar.h2}px`, backgroundColor: "#cbd5e1" }}
                    title={`${t.overview.domestic}: ${bar.h2}`}
                  />
                </div>
                <span className="bar-label">{bar.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
