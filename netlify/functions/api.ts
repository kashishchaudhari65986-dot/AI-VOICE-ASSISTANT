import serverless from "serverless-http";
import { app } from "../../server";

// Netlify enforces this limit at the edge before invoking the function.
// The counter is shared across function instances and grouped by visitor IP + site.
export const config = {
  path: "/api/*",
  method: ["POST"],
  rateLimit: {
    action: "rate_limit",
    windowLimit: 20,
    windowSize: 60,
    aggregateBy: ["ip", "domain"],
  },
} as const;

// Wrapped Netlify Function handler
export const handler = serverless(app);
