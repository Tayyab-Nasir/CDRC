import { getEnquiryDb } from "@/db/enquiries";
import { z } from "zod";
const schema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(35).optional().default(""),
  service: z.enum([
    "Architecture",
    "Interior design",
    "Fit-out & turnkey",
    "Historic preservation",
    "Bespoke details",
    "Something else",
  ]),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(200).optional().default(""),
});
export async function POST(request: Request) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin)
    return Response.json(
      { error: "Please send your enquiry from this website." },
      { status: 403 },
    );
  if (!request.headers.get("Content-Type")?.includes("application/json"))
    return Response.json({ error: "Invalid request format." }, { status: 415 });
  const reader = request.body?.getReader();
  if (!reader)
    return Response.json(
      { error: "Please enter your project details." },
      { status: 400 },
    );
  const decoder = new TextDecoder();
  let body = "",
    bytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 16000) {
      await reader.cancel();
      return Response.json(
        { error: "Your message is too long." },
        { status: 413 },
      );
    }
    body += decoder.decode(value, { stream: true });
  }
  body += decoder.decode();
  let json;
  try {
    json = JSON.parse(body);
  } catch {
    return Response.json(
      { error: "Please check your details and try again." },
      { status: 400 },
    );
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success)
    return Response.json(
      {
        error:
          "Please enter a valid name, email and a project description of at least 10 characters.",
      },
      { status: 400 },
    );
  const data = parsed.data;
  if (data.website) return Response.json({ ok: true });
  try {
    const db = getEnquiryDb();
    const exists = await db
      .prepare(
        "SELECT name,email,phone,service,message FROM enquiries WHERE id = ?",
      )
      .bind(data.id)
      .first();
    if (exists) {
      const same =
        exists.name === data.name &&
        exists.email === data.email.toLowerCase() &&
        exists.phone === data.phone &&
        exists.service === data.service &&
        exists.message === data.message;
      return same
        ? Response.json({ ok: true })
        : Response.json(
            {
              error:
                "This enquiry was already received with different details. Please refresh and send your updated message.",
            },
            { status: 409 },
          );
    }
    const cutoff = new Date(Date.now() - 3600000).toISOString();
    const recent = await db
      .prepare(
        "SELECT COUNT(*) AS count FROM enquiries WHERE email = ? AND created_at > ?",
      )
      .bind(data.email.toLowerCase(), cutoff)
      .first<{ count: number }>();
    if ((recent?.count ?? 0) >= 5)
      return Response.json(
        {
          error:
            "Several enquiries have already been received from this email. Please try again later or email the studio directly.",
        },
        { status: 429 },
      );
    await db
      .prepare(
        "INSERT OR IGNORE INTO enquiries (id,name,email,phone,service,message,created_at) VALUES (?,?,?,?,?,?,?)",
      )
      .bind(
        data.id,
        data.name,
        data.email.toLowerCase(),
        data.phone,
        data.service,
        data.message,
        new Date().toISOString(),
      )
      .run();
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error(
      "Enquiry storage unavailable",
      error instanceof Error ? error.message : "Unknown error",
    );
    return Response.json(
      {
        error:
          "We could not save your enquiry right now. Please try again or email the studio directly.",
      },
      { status: 503 },
    );
  }
}
