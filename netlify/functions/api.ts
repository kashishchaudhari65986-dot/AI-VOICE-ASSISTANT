import serverless from "serverless-http";
import { app } from "../../server";

// Netlify applies this limit at the edge before invoking the function.
// It is shared across function instances and groups traffic by visitor IP + site.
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
