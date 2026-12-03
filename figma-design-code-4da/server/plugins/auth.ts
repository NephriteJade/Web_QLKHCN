import { createAuthPlugin } from "@agent-native/core/server";

export default createAuthPlugin({
  rootAuth: false,
  publicPaths: ["/", "/dashboard", "/api/v1"],
  workspaceAppPublicPaths: ["/", "/dashboard"],
});
