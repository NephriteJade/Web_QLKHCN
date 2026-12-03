import { defineAction } from "@agent-native/core/action";
import { z } from "zod";
import { ensureSeeded } from "../server/bootstrap/seed";
import { getOverviewStatistics } from "../server/services/statistics.service";

export default defineAction({
  description: "Read aggregated QLKHCN KPI and chart statistics from SQL.",
  mcpTool: true,
  schema: z.object({}),
  http: { method: "GET" },
  run: async () => {
    await ensureSeeded();
    return getOverviewStatistics();
  },
});
