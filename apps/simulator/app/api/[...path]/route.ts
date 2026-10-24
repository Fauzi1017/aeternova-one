import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { projectSchema } from "@aeternova/schema";
import { serverAuth, rateLimit } from "../../../lib/server";
export const runtime = "nodejs";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
async function handler(
  req: NextRequest,
  ctx: { params: Promise<{ path: string[] }> },
) {
  const { path } = await ctx.params;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  if (!rateLimit("api:" + ip, 60))
    return NextResponse.json(
      { error: "Too many requests. Retry in one minute." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  if (req.method !== "GET") {
    const origin = req.headers.get("origin");
    const hostOrigin = `${req.nextUrl.protocol}//${req.headers.get("host")}`;
    if (
      origin &&
      origin !== hostOrigin &&
      origin !== process.env.NEXT_PUBLIC_APP_URL
    )
      return NextResponse.json(
        { error: "Origin not allowed." },
        { status: 403 },
      );
  }
  const client = await serverAuth();
  if (!client)
    return NextResponse.json(
      {
        error:
          "Cloud accounts are not configured yet. Your local design remains on this device.",
      },
      { status: 503 },
    );
  async function readBody() {
    const reader = req.body?.getReader();
    if (!reader) throw new Error("Request body required.");
    const parts: Uint8Array[] = [];
    let bytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.length;
      if (bytes > 512000) {
        await reader.cancel();
        throw new Error("Project exceeds the 500 KB limit.");
      }
      parts.push(value);
    }
    return JSON.parse(Buffer.concat(parts).toString());
  }
  const fail = (message: string, status = 400) =>
    NextResponse.json({ error: message }, { status });
  try {
    if (path[0] === "share" && path[1] && /^[a-f0-9]{48}$/.test(path[1])) {
      const { data, error } = await client.rpc("get_shared_project", {
        share_token: path[1],
      });
      if (error || !data)
        return fail("This share is unavailable, disabled, or expired.", 404);
      const document = projectSchema.parse(data);
      if (req.method === "GET" && path.length === 2)
        return NextResponse.json(
          { document },
          { headers: { "Cache-Control": "no-store" } },
        );
      if (req.method === "POST" && path[2] === "duplicate") {
        const {
          data: { user },
        } = await client.auth.getUser();
        if (!user) return fail("Sign in to duplicate this design.", 401);
        document.metadata.name = `${document.metadata.name.slice(0, 110)} copy`;
        const { data: row, error: saveError } = await client.rpc(
          "save_project",
          {
            project_id: crypto.randomUUID(),
            project_document: document,
            expected_revision: 0,
          },
        );
        if (saveError)
          return fail("Could not duplicate the project. Please retry.", 500);
        return NextResponse.json(row);
      }
      return fail("Not found.", 404);
    }
    const {
      data: { user },
    } = await client.auth.getUser();
    if (!user) return fail("Sign in to access cloud projects.", 401);
    if (path[0] !== "projects") return fail("Not found.", 404);
    if (path.length === 1 && req.method === "GET") {
      const { data, error } = await client
        .from("projects")
        .select("id,name,description,updated_at,revision")
        .order("updated_at", { ascending: false })
        .limit(100);
      if (error) return fail("Could not load your projects.", 500);
      return NextResponse.json({ projects: data });
    }
    if (path.length === 1 && req.method === "POST") {
      const body = await readBody();
      const document = projectSchema.parse(body.document);
      if (!uuid.test(body.id || ""))
        return fail("A valid request ID is required.");
      const { data, error } = await client.rpc("save_project", {
        project_id: body.id,
        project_document: document,
        expected_revision: 0,
      });
      if (error)
        return fail(
          "Could not save. Your local design remains available; retry.",
          409,
        );
      return NextResponse.json(data, { status: 201 });
    }
    const id = path[1];
    if (!id || !uuid.test(id)) return fail("Invalid project ID.", 400);
    const { data: owned, error: ownerError } = await client
      .from("projects")
      .select("id")
      .eq("id", id)
      .single();
    if (ownerError || !owned)
      return fail("Project not found or access denied.", 404);
    if (path.length === 2) {
      if (req.method === "GET") {
        const { data, error } = await client
          .from("projects")
          .select("id,name,document,revision,updated_at")
          .eq("id", id)
          .single();
        if (error) return fail("Project unavailable.", 404);
        return NextResponse.json(data);
      }
      if (req.method === "PATCH") {
        const body = await readBody();
        const document = projectSchema.parse(body.document);
        if (!Number.isInteger(body.revision) || body.revision < 1)
          return fail("Reload the project before saving.");
        const { data, error } = await client.rpc("save_project", {
          project_id: id,
          project_document: document,
          expected_revision: body.revision,
        });
        if (error)
          return fail(
            "This version could not be saved. Another tab may have changed it. Export your draft, then reload to compare.",
            409,
          );
        return NextResponse.json(data);
      }
      if (req.method === "DELETE") {
        const { error } = await client.from("projects").delete().eq("id", id);
        if (error) return fail("Could not delete the project.", 500);
        return NextResponse.json({ deleted: true });
      }
    }
    if (path[2] === "versions" && req.method === "GET") {
      const { data, error } = await client
        .from("project_versions")
        .select("id,created_at,document")
        .eq("project_id", id)
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) return fail("Could not load version history.", 500);
      return NextResponse.json({ versions: data });
    }
    if (path[2] === "share") {
      if (req.method === "GET") {
        const { data, error } = await client
          .from("shared_projects")
          .select("token,enabled,expires_at,created_at")
          .eq("project_id", id)
          .order("created_at", { ascending: false });
        if (error) return fail("Could not load sharing settings.", 500);
        return NextResponse.json({ shares: data });
      }
      if (req.method === "DELETE") {
        const { error } = await client
          .from("shared_projects")
          .update({ enabled: false })
          .eq("project_id", id);
        if (error) return fail("Could not disable sharing.", 500);
        return NextResponse.json({ disabled: true });
      }
      if (req.method === "POST") {
        const body = await readBody();
        if (body.confirm !== true)
          return fail("Confirm that you want to publish a read-only snapshot.");
        if (![0, 7, 30].includes(body.expiresDays))
          return fail("Choose a valid expiry.");
        const { data: project } = await client
          .from("projects")
          .select("document")
          .eq("id", id)
          .single();
        const document = projectSchema.parse(project?.document);
        const token = randomBytes(24).toString("hex");
        const { error } = await client
          .from("shared_projects")
          .insert({
            project_id: id,
            token,
            document,
            enabled: true,
            expires_at: body.expiresDays
              ? new Date(Date.now() + body.expiresDays * 86400000).toISOString()
              : null,
          });
        if (error) return fail("Could not share the project.", 500);
        return NextResponse.json({
          token,
          url: `${process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin}/share/${token}`,
        });
      }
    }
    return fail("Not found.", 404);
  } catch (error) {
    return fail(
      error instanceof SyntaxError
        ? "Invalid JSON."
        : error instanceof Error && error.name === "ZodError"
          ? "The project contains invalid component settings."
          : error instanceof Error
            ? error.message
            : "Request failed.",
    );
  }
}
export { handler as GET, handler as POST, handler as PATCH, handler as DELETE };
