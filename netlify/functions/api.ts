import serverless from "serverless-http";
import { app } from "../../server";

// Wrapped Netlify Function handler
export const handler = serverless(app);
