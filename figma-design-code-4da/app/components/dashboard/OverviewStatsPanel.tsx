import { useState } from "react";
import type { DashboardTaskItem } from "@/api/statistics.api";
import type { TranslationDictionary } from "@/i18n/translations";
import type { OverviewStatistics } from "@/types";

export function OverviewStatsPanel({
  stats,
  tasks = [],
  academicYear: controlledYear,
  unit: controlledUnit,
  onChangeAcademicYear,
  onChangeUnit,
  t,
}: {
  stats?: OverviewStatistics;
  tasks?: DashboardTaskItem[];
  academicYear?: string;
  unit?: string;
  onChangeAcademicYear?: (year: string) => void;
  onChangeUnit?: (unit: string) => void;
  t: TranslationDictionary;
}) {
  const [internalYear, setInternalYear] = useState("2025-2026");
  const [internalUnit, setInternalUnit] = useState("all");

  const academicYear = controlledYear ?? internalYear;
  const unit = controlledUnit ?? internalUnit;

  const handleYearChange = (value: string) => {
    setInternalYear(value);
    onChangeAcademicYear?.(value);
  };

  const handleUnitChange = (value: string) => {
    setInternalUnit(value);
    onChangeUnit?.(value);
  };

  const topicsTotal = stats?.topicsTotal ?? 0;
  const pubsTotal = stats?.publicationsTotal ?? 0;
  const advisingTotal = stats?.advisingTotal ?? 0;
  const confsTotal = stats?.conferencesTotal ?? 0;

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

  const fields = stats?.fieldDistribution ?? [];
  const series = stats?.publicationSeries ?? [];

  const maxPubValue = Math.max(
    1,
    ...series.flatMap((bar) => [Number(bar.international || 0), Number(bar.domestic || 0)]),
  );

  return (
    <div className="overview-section-wrap">
      <div className="overview-filters-row">
        <select
          className="select-filter-dropdown"
          value={academicYear}
          onChange={(e) => handleYearChange(e.target.value)}
        >
          <option value="2025-2026">{t.overview.academicYear}: 2025–2026</option>
          <option value="2024-2025">{t.overview.academicYear}: 2024–2025</option>
        </select>

        <select
          className="select-filter-dropdown"
          value={unit}
          onChange={(e) => handleUnitChange(e.target.value)}
        >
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
          <span className="kpi-stat-sub">{t.overview.kpiPubsSub}</span>
        </div>

        <div className="kpi-stat-card">
          <div className="kpi-stat-label">{t.overview.kpiAdvising}</div>
          <div className="kpi-stat-number">{advisingTotal}</div>
          <span className="kpi-stat-sub">{t.overview.kpiAdvisingSub}</span>
        </div>

        <div className="kpi-stat-card">
          <div className="kpi-stat-label">{t.overview.kpiConferences}</div>
          <div className="kpi-stat-number">{confsTotal}</div>
          <span className="kpi-stat-sub">{t.overview.kpiConferencesSub}</span>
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
            {fields.length === 0 ? (
              <div className="empty-state-note">{"Không có dữ liệu thống kê"}</div>
            ) : (
              fields.map((item) => (
                <div key={item.label} className="field-dist-item">
                  <div className="field-dist-labels">
                    <span>{distLabels[item.label] || item.label}</span>
                    <span>{item.count}</span>
                  </div>
                  <div className="field-dist-track">
                    <div
                      className="field-dist-bar"
                      style={{ width: `${Math.min(100, Math.max(0, Number(item.percent || 0)))}%` }}
                    />
                  </div>
                </div>
              ))
            )}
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
            {series.length === 0 ? (
              <div className="empty-state-note">{"Không có dữ liệu biểu đồ"}</div>
            ) : (
              series.map((bar) => {
                const intlVal = Number(bar.international || 0);
                const domVal = Number(bar.domestic || 0);
                const intlHeight = Math.max(4, Math.round((intlVal / maxPubValue) * 120));
                const domHeight = Math.max(4, Math.round((domVal / maxPubValue) * 120));

                return (
                  <div key={bar.label} className="chart-bar-group">
                    <div className="bars-pair">
                      <div
                        className="bar-col bar-col-intl"
                        style={{ height: `${intlHeight}px` }}
                        title={`${t.overview.international}: ${intlVal}`}
                      />
                      <div
                        className="bar-col bar-col-dom"
                        style={{ height: `${domHeight}px` }}
                        title={`${t.overview.domestic}: ${domVal}`}
                      />
                    </div>
                    <span className="bar-label">{seriesLabels[bar.label] || bar.label}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="overview-tasks-card">
        <div className="chart-header">
          <h3 className="chart-title">{t.overview.upcomingTasks ?? "Công việc sắp tới"}</h3>
          <span className="chart-header-meta">{tasks.length}</span>
        </div>
        {tasks.length === 0 ? (
          <div className="empty-state-note">{"Không có công việc sắp tới"}</div>
        ) : (
          <ul className="overview-tasks-list">
            {tasks.map((task) => (
              <li key={task.id} className="overview-task-item">
                <span className="overview-task-title">{task.taskName || task.title || ""}</span>
                <span className="overview-task-meta">
                  {[task.managementModule || task.moduleKey, task.dueDate || task.deadline, task.status].filter(Boolean).join(" • ")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}