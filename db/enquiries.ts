import { env } from "cloudflare:workers";
export function getEnquiryDb() {
  if (!env.DB) throw new Error("Enquiry database is unavailable");
  return env.DB;
}
