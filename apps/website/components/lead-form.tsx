"use client";
import { useLanguage, T } from "@/components/language";

import { useEffect, useRef, useState } from "react";
import { LocalizedLink as Link } from "@/components/language";
import { ArrowUpRight, Download, CheckCircle } from "lucide-react";
import { services, steps, validateFields, type Service } from "@/lib/lead";
import { track } from "@/lib/analytics";
export function LeadForm({
  initialService,
  deliveryEnabled,
}: {
  initialService: Service;
  deliveryEnabled: boolean;
}) {
  const { locale, t } = useLanguage();
  const [service, setService] = useState<Service>(initialService);
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<{
    type: string;
    message: string;
    id?: string;
  } | null>(null);
  const requestId = useRef("");
  const createdAt = useRef(0);
  useEffect(() => {
    createdAt.current = Date.now();
  }, []);
  const form = useRef<HTMLFormElement>(null);
  const sections = steps(service);
  const section = sections[step];
  const last = step === sections.length - 1;
  function errorFocus() {
    setTimeout(
      () =>
        form.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.focus(),
      10,
    );
  }
  function advance() {
    const e = validateFields(data, section.fields);
    setErrors(e);
    if (Object.keys(e).length) {
      errorFocus();
      return;
    }
    track("lead_form_step", { service, step: step + 1, direction: "next" });
    setStep(step + 1);
    setTimeout(
      () => form.current?.querySelector<HTMLElement>("h2")?.focus(),
      10,
    );
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!last) {
      advance();
      return;
    }
    const errs = validateFields(
      data,
      sections.flatMap((s) => s.fields),
    );
    if (!consent) errs.consent = "Proses memerlukan persetujuan Anda.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      const target = sections.findIndex((s) =>
        s.fields.some((f) => errs[f.name]),
      );
      if (target >= 0) setStep(target);
      errorFocus();
      return;
    }
    setPending(true);
    setStatus(null);
    requestId.current ||= crypto.randomUUID();
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service,
          data,
          consent,
          requestId: requestId.current,
          createdAt: createdAt.current,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        if (result.errors) setErrors(result.errors);
        throw new Error(
          result.message || "Permintaan belum berhasil. Silakan coba lagi.",
        );
      }
      setStatus({ type: "success", message: result.message, id: result.id });
      if (result.delivered)
        track("lead_submit", { service, source: "contact" });
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Koneksi bermasalah. Isian tetap tersedia; silakan coba lagi.",
      });
    } finally {
      setPending(false);
    }
  }
  function download() {
    const summary = {
      service: t(services[service]),
      language: locale,
      status: t("Draf lokal — belum dikirim"),
      ...data,
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(summary, null, 2)], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "aeternova-assessment.json";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <form
      ref={form}
      className="contact-form"
      noValidate
      onSubmit={submit}
      onChange={() => {
        if (status?.type !== "success") requestId.current = "";
      }}
    >
      <div className="form-notice">
        <T>
          {deliveryEnabled
            ? "Ceritakan kebutuhan proyek Anda. Tim akan meninjau informasi yang dikirim."
            : "Mode preview: form memvalidasi kebutuhan dan membuat ringkasan yang dapat diunduh. Data belum dikirim ke tim Aeternova."}
        </T>
      </div>
      <div className="field full" style={{ marginBottom: 25 }}>
        <label htmlFor="service">
          <T>{"Saya ingin membahas"}</T>
        </label>
        <select
          id="service"
          value={service}
          disabled={pending || status?.type === "success"}
          onChange={(e) => {
            setService(e.target.value as Service);
            setStep(0);
            setErrors({});
            setStatus(null);
            track("lead_form_start", {
              service: e.target.value,
              source: "contact",
            });
          }}
        >
          {Object.entries(services).map(([key, label]) => (
            <option key={key} value={key}>
              <T>{label}</T>
            </option>
          ))}
        </select>
      </div>
      {status?.type === "success" ? (
        <div role="status" className="submit-status success">
          <CheckCircle size={28} />
          <h2>
            <T>
              {deliveryEnabled ? "Permintaan terkirim." : "Ringkasan siap."}
            </T>
          </h2>
          <p>
            <T>{status.message}</T>
          </p>
          <p className="form-note">
            <T>{"Referensi: "}</T>
            <T>{status.id}</T>
          </p>
          {!deliveryEnabled && (
            <button
              className="button"
              type="button"
              style={{ marginTop: 20 }}
              onClick={download}
            >
              <T>{" Unduh Ringkasan "}</T>
              <Download size={17} />
            </button>
          )}
          <div>
            <button
              className="text-link"
              style={{ background: "none", color: "inherit", marginTop: 20 }}
              type="button"
              onClick={() => {
                setStatus(null);
                requestId.current = "";
              }}
            >
              <T>{" Kembali ke isian "}</T>
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="form-progress" aria-hidden="true">
            {sections.map((_, i) => (
              <span key={i} className={i <= step ? "active" : ""} />
            ))}
          </div>
          <span className="step-label">
            <T>{" LANGKAH "}</T>
            <T>{step + 1}</T>
            <T>{" DARI "}</T>
            <T>{sections.length}</T>
          </span>
          <h2 tabIndex={-1}>
            <T>{section.title}</T>
          </h2>
          <div className="fields">
            {section.fields.map((f) => (
              <div className={`field ${f.full ? "full" : ""}`} key={f.name}>
                <label htmlFor={f.name}>
                  <T>{f.label}</T>
                  <T>{f.required ? " *" : ""}</T>
                </label>
                {f.options ? (
                  <select
                    id={f.name}
                    name={f.name}
                    required={f.required}
                    disabled={pending}
                    value={data[f.name] || ""}
                    aria-invalid={!!errors[f.name]}
                    aria-describedby={
                      errors[f.name] ? `${f.name}-error` : undefined
                    }
                    onChange={(e) =>
                      setData({ ...data, [f.name]: e.target.value })
                    }
                  >
                    <option value="">
                      <T>{"Pilih salah satu"}</T>
                    </option>
                    {f.options.map((o) => (
                      <option key={o} value={o}>
                        <T>{o}</T>
                      </option>
                    ))}
                  </select>
                ) : f.type === "textarea" ? (
                  <textarea
                    id={f.name}
                    name={f.name}
                    required={f.required}
                    disabled={pending}
                    maxLength={2000}
                    value={data[f.name] || ""}
                    aria-invalid={!!errors[f.name]}
                    aria-describedby={
                      errors[f.name] ? `${f.name}-error` : undefined
                    }
                    onChange={(e) =>
                      setData({ ...data, [f.name]: e.target.value })
                    }
                  />
                ) : (
                  <input
                    id={f.name}
                    name={f.name}
                    type={f.type || "text"}
                    required={f.required}
                    disabled={pending}
                    maxLength={2000}
                    min={f.type === "number" ? 1 : undefined}
                    autoComplete={
                      f.name === "name"
                        ? "name"
                        : f.name === "email"
                          ? "email"
                          : f.name === "phone"
                            ? "tel"
                            : f.name === "company"
                              ? "organization"
                              : undefined
                    }
                    value={data[f.name] || ""}
                    aria-invalid={!!errors[f.name]}
                    aria-describedby={
                      errors[f.name] ? `${f.name}-error` : undefined
                    }
                    onChange={(e) =>
                      setData({ ...data, [f.name]: e.target.value })
                    }
                  />
                )}
                <T> </T>
                {errors[f.name] && (
                  <span id={`${f.name}-error`} className="field-error">
                    <T>{errors[f.name]}</T>
                  </span>
                )}
              </div>
            ))}
            {last && (
              <>
                <label className="consent">
                  <input
                    type="checkbox"
                    id="consent"
                    checked={consent}
                    disabled={pending}
                    aria-invalid={!!errors.consent}
                    aria-describedby={
                      errors.consent ? "consent-error" : undefined
                    }
                    onChange={(e) => setConsent(e.target.checked)}
                  />
                  <span>
                    <T>{" Saya menyetujui pemrosesan isian untuk"}</T>
                    <T> </T>
                    <T>
                      {deliveryEnabled
                        ? "konsultasi proyek"
                        : "validasi ringkasan preview"}
                    </T>
                    <T> </T>
                    <T>{" dan telah membaca"}</T>
                    <T> </T>
                    <Link href="/privacy-policy" target="_blank">
                      <T>{" pemberitahuan privasi (tab baru) "}</T>
                    </Link>
                    <T>{" . * "}</T>
                  </span>
                </label>
                {errors.consent && (
                  <span id="consent-error" className="field-error">
                    <T>{errors.consent}</T>
                  </span>
                )}
              </>
            )}
          </div>
          <div className="honeypot" aria-hidden="true">
            <label htmlFor="website">
              <T>{"Website"}</T>
            </label>
            <input
              id="website"
              tabIndex={-1}
              autoComplete="off"
              value={data.website || ""}
              onChange={(e) => setData({ ...data, website: e.target.value })}
            />
          </div>
          {status?.type === "error" && (
            <div role="alert" className="submit-status error">
              <T>{status.message}</T>
            </div>
          )}
          <div className="form-actions">
            <button
              type="button"
              disabled={pending || step === 0}
              onClick={() => {
                setStep(step - 1);
                setErrors({});
                track("lead_form_step", { service, step, direction: "back" });
              }}
            >
              <T>{" ← Kembali "}</T>
            </button>
            <button className="button" type="submit" disabled={pending}>
              <T>
                {pending
                  ? "Memproses…"
                  : last
                    ? deliveryEnabled
                      ? "Kirim Permintaan"
                      : "Buat Ringkasan"
                    : "Lanjutkan"}
              </T>
              <ArrowUpRight size={17} />
            </button>
          </div>
          <p className="form-note">
            <T>
              {
                " * Wajib diisi. Isian tetap tersedia jika permintaan gagal. Jangan memuat ulang halaman sebelum ringkasan disimpan. Foto lokasi dapat dibahas saat tindak lanjut; upload belum diaktifkan. "
              }
            </T>
          </p>
        </>
      )}
    </form>
  );
}
