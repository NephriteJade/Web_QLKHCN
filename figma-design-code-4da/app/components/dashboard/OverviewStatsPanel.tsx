import type { TranslationDictionary } from "@/i18n/translations";
import type { OverviewStatistics } from "@/types";

export function OverviewStatsPanel({
  stats,
  t,
}: {
  stats?: OverviewStatistics;
  t: TranslationDictionary;
}) {
  const topicsTotal = stats?.topicsTotal ?? 46;
  const pubsTotal = stats?.publicationsTotal ?? 128;
  const advisingTotal = stats?.advisingTotal ?? 94;
  const confsTotal = stats?.conferencesTotal ?? 12;

  const distLabels: Record<string, string> = {
    fieldTech: t.overview.fieldTech,
    fieldEnv: t.overview.fieldEnv,
    fieldEcon: t.overview.fieldEcon,
    fieldSocial: t.overview.fieldSocial,
  };
  const seriesLabels: Record<string, string> = {
    sem1_2324: t.overview.sem1_2324,
    sem2_2324: t.overview.sem2_2324,
    sem1_2425: t.overview.sem1_2425,
    sem2_2425: t.overview.sem2_2425,
  };

  const fields = stats?.fieldDistribution ?? [
    { label: "fieldTech", count: 18, percent: 39 },
    { label: "fieldEnv", count: 12, percent: 26 },
    { label: "fieldEcon", count: 9, percent: 20 },
    { label: "fieldSocial", count: 7, percent: 15 },
  ];
  const series = stats?.publicationSeries ?? [
    { label: "sem1_2324", international: 75, domestic: 30 },
    { label: "sem2_2324", international: 85, domestic: 35 },
    { label: "sem1_2425", international: 100, domestic: 50 },
    { label: "sem2_2425", international: 115, domestic: 55 },
  ];

  return (
    <div className="overview-section-wrap">
      <div className="overview-filters-row">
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
          <div className="kpi-stat-number">{topicsTotal}</div>
          <span className="kpi-stat-sub">
            {topicsTotal} {t.overview.kpiTopicsSub}
          </span>
        </div>

        <div className="kpi-stat-card">
          <div className="kpi-stat-label">{t.overview.kpiPubs}</div>
          <div className="kpi-stat-number">{pubsTotal}</div>
          <span className="kpi-stat-sub">86 {t.overview.kpiPubsSub}</span>
        </div>

        <div className="kpi-stat-card">
          <div className="kpi-stat-label">{t.overview.kpiAdvising}</div>
          <div className="kpi-stat-number">{advisingTotal}</div>
          <span className="kpi-stat-sub">{t.overview.kpiAdvisingSub}</span>
        </div>

        <div className="kpi-stat-card">
          <div className="kpi-stat-label">{t.overview.kpiConferences}</div>
          <div className="kpi-stat-number">{confsTotal}</div>
          <span className="kpi-stat-sub">4 {t.overview.kpiConferencesSub}</span>
        </div>
      </div>

      <div className="overview-charts-grid overview-charts-spaced">
        <div className="overview-chart-card">
          <div className="chart-header">
            <h3 className="chart-title">{t.overview.chartDistTitle}</h3>
            <span className="chart-header-meta">
              {topicsTotal} {t.overview.kpiTopicsSub}
            </span>
          </div>
          <div className="field-dist-list">
            {fields.map((item) => (
              <div key={item.label} className="field-dist-item">
                <div className="field-dist-labels">
                  <span>{distLabels[item.label] || item.label}</span>
                  <span>{item.count}</span>
                </div>
                <div className="field-dist-track">
                  <div className="field-dist-bar" style={{ width: `${item.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="overview-chart-card">
          <div className="chart-header">
            <h3 className="chart-title">{t.overview.chartPubTitle}</h3>
            <div className="chart-legend">
              <div>
                <span className="legend-dot chart-dot-intl" />
                <span>{t.overview.international}</span>
              </div>
              <div>
                <span className="legend-dot chart-dot-dom" />
                <span>{t.overview.domestic}</span>
              </div>
            </div>
          </div>
          <div className="bars-container">
            {series.map((bar) => (
              <div key={bar.label} className="chart-bar-group">
                <div className="bars-pair">
                  <div
                    className="bar-col bar-col-intl"
                    style={{ height: `${bar.international}px` }}
                    title={`${t.overview.international}: ${bar.international}`}
                  />
                  <div
                    className="bar-col bar-col-dom"
                    style={{ height: `${bar.domestic}px` }}
                    title={`${t.overview.domestic}: ${bar.domestic}`}
                  />
                </div>
                <span className="bar-label">{seriesLabels[bar.label] || bar.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
