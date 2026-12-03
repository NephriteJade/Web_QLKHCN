import { getDb, schema } from "../db";

export interface OverviewStatisticsDto {
  topicsTotal: number;
  publicationsTotal: number;
  advisingTotal: number;
  conferencesTotal: number;
  fieldDistribution: { label: string; count: number; percent: number }[];
  publicationSeries: { label: string; international: number; domestic: number }[];
}

export async function getOverviewStatistics(): Promise<OverviewStatisticsDto> {
  const db = getDb();
  const [topics, pubs, masters, bachelors, phds, confs] = await Promise.all([
    db.select().from(schema.facultyTopics),
    db.select().from(schema.publications),
    db.select().from(schema.masterTheses),
    db.select().from(schema.bachelorTheses),
    db.select().from(schema.phdCandidates),
    db.select().from(schema.conferences),
  ]);

  const topicsTotal = 44 + topics.length;
  const publicationsTotal = 126 + pubs.length;
  const advisingTotal = 88 + masters.length + bachelors.length + phds.length;
  const conferencesTotal = 10 + confs.length;

  return {
    topicsTotal,
    publicationsTotal,
    advisingTotal,
    conferencesTotal,
    fieldDistribution: [
      { label: "fieldTech", count: 18, percent: 39 },
      { label: "fieldEnv", count: 12, percent: 26 },
      { label: "fieldEcon", count: 9, percent: 20 },
      { label: "fieldSocial", count: 7, percent: 15 },
    ],
    publicationSeries: [
      { label: "sem1_2324", international: 75, domestic: 30 },
      { label: "sem2_2324", international: 85, domestic: 35 },
      { label: "sem1_2425", international: 100, domestic: 50 },
      { label: "sem2_2425", international: 115, domestic: 55 },
    ],
  };
}
