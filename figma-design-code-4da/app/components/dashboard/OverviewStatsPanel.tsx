import { useState } from "react";
import { useOverviewStats } from "@/hooks/useOverviewStats";
import type { TranslationDictionary } from "@/i18n/translations";
import type { OverviewStatistics, Role } from "@/types";

export function OverviewStatsPanel({
  stats: initialStats,
  t,
  role = "admin",
  userId,
}: {
  stats?: OverviewStatistics;
  t: TranslationDictionary;
  role?: Role;
  userId?: string;
}) {
  const [academicYear, setAcademicYear] = useState("2025-2026");
  const [unit, setUnit] = useState("all");
  const statsQuery = useOverviewStats(true, { academicYear, unit, role, userId });
  const stats = statsQuery.data ?? initialStats;
  const topicsTotal = stats?.topicsTotal ?? 0;
  const pubsTotal = stats?.publicationsTotal ?? 0;
  const advisingTotal = stats?.advisingTotal ?? 0;
  const confsTotal = stats?.conferencesTotal ?? 0;

  const isStudent = role === "student";
  const isTeacher = role === "teacher";
  const roleTitle = isStudent
    ? t.overview.roleStudentTitle
    : isTeacher
      ? t.overview.roleTeacherTitle
      : t.overview.roleAdminTitle;
  const roleSub = isStudent
    ? t.overview.roleStudentSub
    : isTeacher
      ? t.overview.roleTeacherSub
      : t.overview.roleAdminSub;
  const topicsLabel = isStudent
    ? t.overview.studentTopics
    : isTeacher
      ? t.overview.myTopics
      : t.overview.kpiTopics;
  const pubsLabel = isTeacher ? t.overview.myPubs : t.overview.kpiPubs;
  const advisingLabel = isStudent
    ? t.overview.studentTheses
    : isTeacher
      ? t.overview.myAdvising
      : t.overview.kpiAdvising;
  const advisingSub = isStudent
    ? t.overview.studentTheses
    : t.overview.kpiAdvisingSub;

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
  const maxBar = Math.max(
    1,
    ...series.flatMap((bar) => [bar.international, bar.domestic]),
  );
  const scaleBar = (val: number) =>
    val > 0 ? Math.max(8, Math.round((val / maxBar) * 102)) : 0;

  return (
    <div className="overview-section-wrap">
      <div className={`overview-role-banner overview-role-banner--${role}`}>
        <div>
          <h3 className="overview-role-title">{roleTitle}</h3>
          <p className="overview-role-sub">{roleSub}</p>
        </div>
        <span className="overview-role-badge">
          {isStudent ? t.studentRole : isTeacher ? t.teacherRole : t.adminRole}
        </span>
      </div>

      <div className="overview-filters-row">
        <select
          className="select-filter-dropdown"
          value={academicYear}
          onChange={(e) => setAcademicYear(e.target.value)}
        >
          <option value="2025-2026">{t.overview.academicYear}: 2025–2026</option>
          <option value="2024-2025">{t.overview.academicYear}: 2024–2025</option>
        </select>
        <select
          className="select-filter-dropdown"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
        >
          <option value="all">{t.overview.allUnits}</option>
          <option value="cntt">{t.overview.unitIT}</option>
          <option value="mt">{t.overview.unitEnv}</option>
        </select>
      </div>

      <div className="overview-kpi-row">
        <div className="kpi-stat-card">
          <div className="kpi-stat-label">{topicsLabel}</div>
          <div className="kpi-stat-number">{topicsTotal}</div>
          <span className="kpi-stat-sub">
            {topicsTotal} {t.overview.kpiTopicsSub}
          </span>
        </div>

        <div className="kpi-stat-card">
          <div className="kpi-stat-label">{pubsLabel}</div>
          <div className="kpi-stat-number">{pubsTotal}</div>
          <span className="kpi-stat-sub">{t.overview.kpiPubsSub}</span>
        </div>

        <div className="kpi-stat-card">
          <div className="kpi-stat-label">{advisingLabel}</div>
          <div className="kpi-stat-number">{advisingTotal}</div>
          <span className="kpi-stat-sub">{advisingSub}</span>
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
          {topicsTotal > 0 ? (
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
          ) : (
            <div className="overview-empty-state">{t.overview.noData}</div>
          )}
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
          {pubsTotal > 0 && series.length > 0 ? (
            <div className="bars-container">
              {series.map((bar) => (
                <div key={bar.label} className="chart-bar-group">
                  <div className="bars-pair">
                    <div className="bar-col-wrap">
                      <span className="bar-val">{bar.international}</span>
                      <div
                        className="bar-col bar-col-intl"
                        style={{ height: `${scaleBar(bar.international)}px` }}
                        title={`${t.overview.international}: ${bar.international}`}
                      />
                    </div>
                    <div className="bar-col-wrap">
                      <span className="bar-val">{bar.domestic}</span>
                      <div
                        className="bar-col bar-col-dom"
                        style={{ height: `${scaleBar(bar.domestic)}px` }}
                        title={`${t.overview.domestic}: ${bar.domestic}`}
                      />
                    </div>
                  </div>
                  <span className="bar-label">{seriesLabels[bar.label] || bar.label}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="overview-empty-state">{t.overview.noData}</div>
          )}
        </div>
      </div>
    </div>
  );
}
