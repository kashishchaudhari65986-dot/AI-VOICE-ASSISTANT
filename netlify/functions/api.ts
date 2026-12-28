import serverless from "serverless-http";
import { app } from "../../server";

// Netlify applies this limit at the edge before invoking the function.
// The counter is shared across function instances and grouped by visitor IP + site.
// Wrapped Netlify Function handler
export const handler = serverless(app);
