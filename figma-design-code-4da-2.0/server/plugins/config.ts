import { defineAppConfig } from "@agent-native/core/server";

// Refuse opt-in default plugins so the app does not boot Slack/Telegram/etc
// integration routes, Sentry error tracking, the PTY terminal, or observability
// memory. `plugins.disabled` is read from getAppConfig() (this `app` layer).
// Auth and the core routes are required for the web application to run.
export default defineAppConfig({
  plugins: {
    disabled: ["integrations", "observational-memory", "sentry", "terminal"],
  },
  app: {
    homePath: "/",
  },
});
