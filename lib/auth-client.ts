import { createAuthClient } from "better-auth/react";
import { convexClient } from "@convex-dev/better-auth/client/plugins";

//Allows clients to interact with Better Auth 
export const authClient = createAuthClient({
  plugins: [convexClient()],
});