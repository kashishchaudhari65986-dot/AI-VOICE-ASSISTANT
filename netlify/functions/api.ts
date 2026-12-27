import serverless from "serverless-http";
import { app } from "../../server";

// Netlify enforces this limit at the edge before invoking the function.
// The aggregation is per visitor IP and domain, shared across function instances.
export const config = {
  path: "/api/*",
  rateLimit: {
    windowLimit: 20,
    windowSize: 60,
    aggregateBy: ["ip", "domain"],
  },
} as const;

// Wrapped Netlify Function handler
export const handler = serverless(app);
