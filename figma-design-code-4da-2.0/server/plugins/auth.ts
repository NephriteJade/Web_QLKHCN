import { createAuthPlugin } from "@agent-native/core/server";

// Email/password auth with optional Google OAuth (enabled automatically when
// GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set). No marketing copy — a
// blank app defines its own brand on the login page when it needs one by setting loginHtml in this config.
export default createAuthPlugin({
  rootAuth: false, // auth is not served on / by default
  // The app owns its own login screen (src/pages/LoginPage.tsx) and route guard
  // (src/components/auth/AuthGuard.tsx). Keeping the app pages out of the
  // framework's sign-in gate means opening `/` always shows the custom
  // "Đăng nhập hệ thống" screen instead of agent-native's `/sign-in` page.
  // API and `/_agent-native/*` requests stay protected by the framework.
  workspaceAppAudience: "public",
});
