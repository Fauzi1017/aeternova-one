import { NextRequest, NextResponse } from "next/server";
import { services, steps, validateFields, type Service } from "@/lib/lead";
export const runtime = "nodejs";
// Process-local fallback. Configure shared edge rate limiting for multi-instance production.
const rate = new Map<string, { count: number; until: number }>();
const completed = new Map<
  string,
  { expires: number; payload: Record<string, unknown> }
>();
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (
    origin &&
    origin !== request.nextUrl.origin &&
    origin !== `${request.nextUrl.protocol}//${request.headers.get("host")}` &&
    origin !== process.env.NEXT_PUBLIC_SITE_URL
  )
    return NextResponse.json(
      { message: "Origin tidak diizinkan." },
      { status: 403 },
    );
  if (!request.headers.get("content-type")?.includes("application/json"))
    return NextResponse.json(
      { message: "Format permintaan tidak didukung." },
      { status: 415 },
    );
  const now = Date.now();
  for (const [k, v] of rate) if (v.until < now) rate.delete(k);
  for (const [k, v] of completed) if (v.expires < now) completed.delete(k);
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const current = rate.get(ip) || { count: 0, until: now + 60_000 };
  if (current.count >= 10)
    return NextResponse.json(
      {
        message:
          "Terlalu banyak permintaan. Tunggu satu menit sebelum mencoba lagi.",
      },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  current.count++;
  rate.set(ip, current);
  let body;
  try {
    const reader = request.body?.getReader();
    if (!reader) throw new Error();
    const parts: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 24_000) {
        await reader.cancel();
        return NextResponse.json(
          { message: "Permintaan terlalu besar." },
          { status: 413 },
        );
      }
      parts.push(value);
    }
    body = JSON.parse(Buffer.concat(parts).toString("utf8"));
  } catch {
    return NextResponse.json(
      { message: "Permintaan tidak valid." },
      { status: 400 },
    );
  }
  if (
    !body ||
    typeof body !== "object" ||
    typeof body.service !== "string" ||
    !Object.hasOwn(services, body.service) ||
    !body.data ||
    typeof body.data !== "object" ||
    Array.isArray(body.data)
  )
    return NextResponse.json(
      { message: "Pilih layanan dan isi data yang sesuai." },
      { status: 400 },
    );
  const service = body.service as Service;
  const fields = steps(service).flatMap((s) => s.fields);
  const errors = validateFields(body.data, fields);
  if (body.consent !== true) errors.consent = "Persetujuan diperlukan.";
  if (Object.keys(errors).length)
    return NextResponse.json(
      { message: "Periksa kembali isian Anda.", errors },
      { status: 422 },
    );
  if (
    body.data.website ||
    typeof body.createdAt !== "number" ||
    now - body.createdAt < 1500
  )
    return NextResponse.json(
      { message: "Permintaan belum dapat diproses. Silakan coba kembali." },
      { status: 400 },
    );
  if (
    typeof body.requestId !== "string" ||
    !/^[a-f0-9-]{36}$/.test(body.requestId)
  )
    return NextResponse.json(
      { message: "Referensi permintaan tidak valid." },
      { status: 400 },
    );
  const existing = completed.get(body.requestId);
  if (existing) return NextResponse.json(existing.payload);
  const data = Object.fromEntries(
    fields.map((f) => [
      f.name,
      typeof body.data[f.name] === "string" ? body.data[f.name].trim() : "",
    ]),
  );
  const endpoint = process.env.LEAD_WEBHOOK_URL;
  if (!endpoint) {
    return NextResponse.json({
      delivered: false,
      id: body.requestId,
      message:
        "Isian telah divalidasi. Belum dikirim atau disimpan sebagai lead. Unduh ringkasan Anda; kontak resmi dan tujuan pengiriman masih menunggu konfigurasi.",
    });
  }
  try {
    if (!endpoint.startsWith("https://"))
      throw new Error("Endpoint must use HTTPS");
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": body.requestId,
        ...(process.env.LEAD_WEBHOOK_TOKEN
          ? { Authorization: `Bearer ${process.env.LEAD_WEBHOOK_TOKEN}` }
          : {}),
      },
      body: JSON.stringify({
        lead_id: body.requestId,
        created_at: new Date().toISOString(),
        service,
        data,
        consent: true,
        source: "website",
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("Delivery failed");
    const payload = {
      delivered: true,
      id: body.requestId,
      message:
        "Permintaan diterima oleh sistem tujuan. Simpan nomor referensi ini untuk tindak lanjut. Jadwal respons akan dikonfirmasi oleh tim.",
    };
    completed.set(body.requestId, { expires: now + 3600_000, payload });
    return NextResponse.json(payload);
  } catch {
    return NextResponse.json(
      {
        message:
          "Pengiriman belum terkonfirmasi. Isian Anda tetap tersedia. Coba kembali; referensi yang sama digunakan untuk menghindari duplikasi.",
      },
      { status: 502 },
    );
  }
}
