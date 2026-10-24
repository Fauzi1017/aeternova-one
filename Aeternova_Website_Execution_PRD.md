# Aeternova Website — Execution PRD

> Status: implementation-ready brief  
> Product: Corporate website for solar energy and custom IoT services  
> Primary market: Indonesia  
> Default language: Bahasa Indonesia  
> Brand line: *Powering what comes next.*

## Instructions for the implementation agent

Build the production-ready Aeternova website described in this document. Treat the requirements, content, design tokens, routes, form behavior, accessibility targets, and acceptance criteria below as the source of truth.

### Execution mode

1. Inspect the existing repository, framework, package manager, scripts, environment examples, and project conventions before changing code.
2. If an existing application is present, extend it without replacing unrelated user work. If no application exists, scaffold a maintainable Next.js application using TypeScript, App Router, Tailwind CSS, and reusable components.
3. Implement the MVP routes, responsive UI, metadata, structured data, lead forms, validation, loading/error/success states, and content architecture defined below.
4. Use semantic HTML, keyboard-accessible controls, visible focus states, reduced-motion support, optimized responsive images, and WCAG 2.2 AA contrast targets.
5. Keep business content separate from presentation code. Use typed local content modules first unless a CMS is already configured; preserve a clean migration path to the CMS models in this PRD.
6. Use the supplied copy. Do not invent company statistics, testimonials, certifications, client names, project outcomes, addresses, prices, warranties, partner logos, or legal claims. Use clearly labeled placeholders or gracefully hide proof sections when verified data is unavailable.
7. Do not expose secrets. Add required keys only to `.env.example`, with safe placeholder values and short setup notes.
8. Prefer reliable, lightweight interactions. Avoid heavy 3D, autoplay video, or decorative animation that harms performance or clarity.
9. Run the repository's lint, type-check, test, and production-build commands. Fix issues caused by the implementation and report any pre-existing blockers precisely.
10. Finish with a concise implementation summary covering changed files, routes, configuration, verification results, and remaining inputs that require the owner.

### MVP route contract

| Route | Required outcome |
|---|---|
| `/` | Complete homepage in the order defined in the appendix. |
| `/solar-energy` | Solar offer, configurations, process, sizing education, FAQ, and contextual assessment CTA. |
| `/custom-iot` | IoT use cases, feasibility/discovery approach, process, FAQ, and contextual consultation CTA. |
| `/projects` | Filterable project listing with honest empty state when no verified projects exist. |
| `/projects/[slug]` | Reusable case-study template matching the required content model. |
| `/about` | Purpose, capabilities, principles, process, and only verified organizational proof. |
| `/insights` | Article listing with category support and useful empty state. |
| `/insights/[slug]` | Accessible article template with metadata and related content support. |
| `/contact` | Solar, IoT, partnership, and general consultation paths with consent. |
| `/privacy` | Plain-language privacy placeholder clearly marked for legal review. |

### Required implementation outputs

- Responsive header, footer, buttons, service cards, project cards, process steps, FAQ accordion, filters, form controls, status/empty states, and data-display primitives.
- Contextual multi-step lead form with client and server validation, spam mitigation hook, retry-safe submission behavior, consent, and privacy notice.
- Safe fallback submission adapter that works locally without pretending a lead was delivered; external email, CRM, database, or upload integrations must be isolated behind interfaces.
- Metadata defaults, canonical handling, Open Graph support, sitemap, robots rules, and appropriate Organization, Service, Breadcrumb, FAQ, and Article schema where real data exists.
- Analytics event adapter for the event names in this PRD. It must remain no-op until analytics is configured and must never send sensitive form values.
- README setup instructions and `.env.example` updates when the build introduces configuration.

### Quality gate

Implementation is complete only when:

- All MVP routes render at 360, 768, 1024, and 1440 px without horizontal overflow.
- Navigation and all interactive elements work with keyboard only.
- Forms expose labels, instructions, validation messages, pending state, failure recovery, and success state.
- No lorem ipsum, broken links, fabricated proof, runtime console errors, TypeScript errors, or failed production build remain.
- Images and fonts are optimized; motion honors `prefers-reduced-motion`.
- The result retains a clean content/CMS boundary and reusable design tokens.

---

BRAND • PRODUCT • EXPERIENCE

Aeternova  
Website Blueprint

Struktur website, content system, PRD implementasi, dan design system

| **CORE DIRECTION** Aeternova diposisikan sebagai energy & intelligent systems partner: dapat dipercaya untuk instalasi solar, sekaligus fleksibel untuk membangun solusi IoT yang benar-benar sesuai kebutuhan. |
|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|

| **AREA** | **ARAH UTAMA**                                                                          |
|----------|-----------------------------------------------------------------------------------------|
| Bisnis   | Solar system mulai 500 W hingga proyek skala besar; custom IoT lintas use case.         |
| Target   | Rumah, UMKM, properti, agribisnis, industri ringan, institusi, dan partner proyek.      |
| Konversi | Konsultasi kebutuhan → survey/assessment → proposal → instalasi → monitoring & support. |
| Karakter | Tegas, modern, engineering-led, transparan, aman, dan bertahan lama.                    |

Prepared for implementation

# 1. Executive Summary

Website Aeternova harus menjawab tiga pertanyaan dalam kurang dari 10 detik: apa yang dikerjakan, apakah timnya dapat dipercaya, dan bagaimana memulai konsultasi. Arsitektur konten mengutamakan dua jalur layanan—Solar Energy dan Custom IoT—dengan satu funnel konsultasi yang konsisten.

| **OBJECTIVE**                 | **SUCCESS SIGNAL**                                                                       |
|-------------------------------|------------------------------------------------------------------------------------------|
| Membangun kredibilitas        | Pengunjung memahami kapabilitas, proses kerja, standar keselamatan, dan cakupan support. |
| Menghasilkan lead berkualitas | Form mengumpulkan tipe proyek, lokasi, kebutuhan daya/use case, timeline, dan kontak.    |
| Menjelaskan solusi kompleks   | Estimator ringan, use-case pages, diagram proses, FAQ, serta project stories.            |
| Siap tumbuh                   | CMS untuk layanan, proyek, insight, FAQ, testimonial, dan area layanan.                  |

## Product principles

- Clarity before spectacle — animasi mendukung pemahaman, bukan menghambat.

- Proof over claims — tampilkan data proyek, metode kerja, dokumentasi, dan hasil terukur.

- Consultative conversion — CTA utama selalu mengarah ke assessment, bukan hard-selling.

- Mobile and field friendly — cepat dibuka di jaringan seluler dan nyaman dipakai dari WhatsApp.

- Built for trust — biaya, lingkup, garansi, privacy, dan ekspektasi proses dijelaskan dengan jujur.

# 2. Brand & Positioning

## Positioning statement

| **POSITIONING** Untuk pemilik rumah dan bisnis yang membutuhkan energi lebih mandiri serta sistem yang lebih cerdas, Aeternova merancang dan mengimplementasikan solar serta IoT secara end-to-end—terukur, modular, dan siap berkembang. |
|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|

| **PILLAR**              | **MESSAGE**                                                            | **PROOF TO SHOW**                                           |
|-------------------------|------------------------------------------------------------------------|-------------------------------------------------------------|
| Reliable energy         | Sistem dirancang berdasarkan kebutuhan nyata, bukan paket asal jadi.   | Assessment beban, simulasi, BOM, commissioning, monitoring. |
| Intelligent control     | Data dan otomasi membuat aset lebih mudah dipantau serta dikendalikan. | Dashboard, alert, remote control, sensor, integration.      |
| Engineered to last      | Arsitektur modular, aman, maintainable, dan punya jalur upgrade.       | Diagram sistem, SOP, garansi, maintenance plan.             |
| One accountable partner | Satu partner dari discovery hingga after-sales.                        | Tahapan kerja, PIC proyek, SLA support.                     |

## Tagline architecture

| **ROLE**                | **COPY**                                   |
|-------------------------|--------------------------------------------|
| Primary brand line      | Powering what comes next.                  |
| Indonesian support line | Energi lebih mandiri. Sistem lebih cerdas. |
| Solar line              | Clean energy, engineered around you.       |
| IoT line                | Connect. Measure. Automate.                |

# 3. Audience & Jobs-to-be-Done

| **SEGMENT**          | **NEED / PAIN**                                 | **DECISION DRIVER**                      | **PRIMARY CTA**     |
|----------------------|-------------------------------------------------|------------------------------------------|---------------------|
| Residential          | Tagihan listrik, backup daya, monitoring rumah. | Aman, rapi, payback jelas, support.      | Hitung kebutuhan    |
| UMKM & Commercial    | Biaya operasional dan continuity.               | ROI, minim downtime, scalable.           | Jadwalkan survey    |
| Agriculture          | Pompa, sensor lahan, irigasi, lokasi remote.    | Tahan cuaca, offline-capable, alert.     | Diskusikan use case |
| Property / Industry  | Multi-site monitoring dan integrasi.            | SLA, security, documentation.            | Request proposal    |
| Partner / Contractor | Butuh engineering atau deployment partner.      | Scope jelas, respons cepat, white-label. | Become a partner    |

## Key objections to resolve

- “Apakah 500 W terlalu kecil?” — jelaskan sistem modular dan minimum scope.

- “Berapa harganya?” — berikan range hanya setelah input minimum; hindari janji harga tanpa survey.

- “Kalau mendung atau mati listrik?” — edukasi on-grid, hybrid, off-grid, battery, dan batasannya.

- “Apakah IoT aman?” — jelaskan role access, encryption, data ownership, fail-safe, dan maintenance.

- “Siapa yang merawat?” — tampilkan warranty, preventive maintenance, dan channel support.

# 4. Information Architecture

| **LEVEL 1**  | **LEVEL 2 / TEMPLATE**                                      | **PURPOSE**                                                   |
|--------------|-------------------------------------------------------------|---------------------------------------------------------------|
| Home         | —                                                           | Positioning, proof, layanan, proses, project highlights, CTA. |
| Solutions    | Solar Energy; Custom IoT                                    | Overview dua kapabilitas utama.                               |
| Solar Energy | Residential; Business; Hybrid/Off-grid; Maintenance         | Edukasi konfigurasi dan menangkap lead solar.                 |
| Custom IoT   | Smart Home; Smart Farming; Energy Monitoring; Custom System | Menjual use case dan discovery consultation.                  |
| Projects     | Listing; Project detail                                     | Bukti delivery, tantangan, arsitektur, hasil.                 |
| How We Work  | Process; Safety & Quality; Support                          | Mengurangi risiko persepsi.                                   |
| Insights     | Articles; Guides; FAQ                                       | SEO, edukasi, dan nurturing.                                  |
| Company      | About; Partner; Careers                                     | Kredibilitas organisasi.                                      |
| Contact      | Consultation form; WhatsApp                                 | Konversi dan qualification.                                   |

| **MVP NAVIGATION** Home • Solar Energy • Custom IoT • Projects • About • Insights • Contact. Gunakan mega menu hanya setelah jumlah halaman solusi bertambah. |
|---------------------------------------------------------------------------------------------------------------------------------------------------------------|

# 5. Page Blueprint & Ready-to-use Content

## 5.1 Home

<table>
<colgroup>
<col style="width: 33%" />
<col style="width: 33%" />
<col style="width: 33%" />
</colgroup>
<thead>
<tr class="header">
<th><strong>SECTION</strong></th>
<th><strong>CONTENT / COPY</strong></th>
<th><strong>UI &amp; CTA</strong></th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td>Hero</td>
<td>Eyebrow: Solar Energy &amp; Intelligent Systems<br />
H1: Powering what comes next.<br />
Body: Aeternova merancang solar system mulai 500 W hingga skala komersial, serta solusi IoT khusus untuk rumah, bisnis, pertanian, dan kebutuhan operasional.</td>
<td>Primary: Konsultasikan Proyek<br />
Secondary: Lihat Solusi<br />
Visual: solar array + live data layer.</td>
</tr>
<tr class="even">
<td>Trust strip</td>
<td>Designed around your needs • End-to-end implementation • Monitoring &amp; support</td>
<td>Logo partner/certification hanya jika valid.</td>
</tr>
<tr class="odd">
<td>Two capabilities</td>
<td>Solar Energy — sistem on-grid, hybrid, off-grid, battery-ready.<br />
Custom IoT — sensor, dashboard, automation, alert, integration.</td>
<td>Explore Solar / Explore IoT</td>
</tr>
<tr class="even">
<td>Why Aeternova</td>
<td>Right-sized design; transparent proposal; modular architecture; accountable support.</td>
<td>4 benefit cards, masing-masing dengan proof.</td>
</tr>
<tr class="odd">
<td>Use cases</td>
<td>Rumah; UMKM; komersial; smart farming; remote monitoring.</td>
<td>Filter/chips → landing page terkait.</td>
</tr>
<tr class="even">
<td>How it works</td>
<td>Consult → Assess → Design → Install → Monitor &amp; Improve.</td>
<td>CTA: Mulai assessment</td>
</tr>
<tr class="odd">
<td>Featured projects</td>
<td>Masalah, solusi, kapasitas/perangkat, hasil, lokasi umum.</td>
<td>Lihat semua proyek</td>
</tr>
<tr class="even">
<td>Estimator teaser</td>
<td>“Ceritakan kebutuhan Anda dalam 2 menit.”</td>
<td>Mulai estimasi</td>
</tr>
<tr class="odd">
<td>FAQ</td>
<td>6 pertanyaan terpenting solar + IoT.</td>
<td>Baca FAQ lengkap</td>
</tr>
<tr class="even">
<td>Final CTA</td>
<td>H1: Let’s build a smarter, more resilient system.<br />
Body: Mulai dari kebutuhan Anda. Tim kami membantu menyusun opsi yang realistis.</td>
<td>Konsultasi gratis / WhatsApp</td>
</tr>
</tbody>
</table>

## 5.2 Solar Energy

Hero: “Solar that fits today—and grows with tomorrow.” Dukungan: “Mulai dari 500 W, dirancang berdasarkan profil beban, kondisi lokasi, target penghematan, dan kebutuhan backup Anda.”

- Solution selector: On-grid / Hybrid / Off-grid / Solar pumping / Energy monitoring.

- Solar sizing explainer: konsumsi, peak load, jam operasi, roof/land condition, PLN configuration.

- What you receive: assessment, design, proposal & BOM, installation, commissioning, handover, monitoring.

- System components: panel, inverter, battery, mounting, protection, monitoring—jelaskan perannya tanpa mengunci merek.

- Expected output: gunakan range dan disclaimer; jangan menjanjikan penghematan sebelum data tersedia.

- CTA: “Hitung kebutuhan solar” dengan multi-step form.

### Suggested solar form fields

| **STEP**    | **FIELDS**                                                           |
|-------------|----------------------------------------------------------------------|
| 1\. Context | Property type, city/regency, ownership status.                       |
| 2\. Energy  | Monthly bill range, power capacity, daytime usage, outage frequency. |
| 3\. Goal    | Saving, backup, off-grid, sustainability, expansion.                 |
| 4\. Site    | Roof type/area, shading knowledge, photo upload optional.            |
| 5\. Contact | Name, company, WhatsApp, email, preferred contact time, consent.     |

## 5.3 Custom IoT

Hero: “Connect what matters. Automate what slows you down.” Dukungan: “Dari sensor dan gateway hingga dashboard, alert, dan kontrol—Aeternova membangun sistem IoT sesuai lingkungan, proses, dan target operasional Anda.”

| **USE CASE**      | **VALUE**                              | **EXAMPLE MODULES**                              |
|-------------------|----------------------------------------|--------------------------------------------------|
| Smart Home        | Kenyamanan, safety, energy visibility. | Lighting, access, leak/smoke, energy, scenes.    |
| Smart Farming     | Keputusan berbasis kondisi lapangan.   | Soil/weather sensor, irrigation, pump, alert.    |
| Energy Monitoring | Menemukan pemborosan dan anomali.      | Meter, circuit monitoring, dashboard, threshold. |
| Remote Asset      | Kurangi kunjungan manual dan downtime. | Telemetry, health status, alert, command.        |
| Custom Automation | Digitalisasi proses spesifik.          | Sensor → rule → actuator → audit log.            |

### Discovery content

- What should be measured?

- What action should happen automatically?

- Who needs visibility or control?

- What happens if internet or power is unavailable?

- Which systems must be integrated?

- What environment, accuracy, frequency, and security constraints apply?

| **IMPORTANT** Jangan menjual “semua bisa di-IoT-kan.” Tunjukkan proses feasibility, prototype/pilot, validation, deployment, dan maintenance agar brand terasa engineering-led. |
|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|

## 5.4 Projects / Case Study

| **BLOCK** | **REQUIRED CONTENT**                                                    |
|-----------|-------------------------------------------------------------------------|
| Overview  | Client type, region, project type, year, scope; anonimisasi bila perlu. |
| Challenge | Kondisi awal dan constraint yang nyata.                                 |
| Solution  | Architecture, key components, integration, dan alasan keputusan.        |
| Delivery  | Timeline, installation/prototype process, testing, training.            |
| Outcome   | Data terukur: output, coverage, automation, downtime, response time.    |
| Gallery   | Site, equipment, dashboard, commissioning; tanpa data sensitif.         |
| Next step | CTA ke layanan relevan dan konsultasi.                                  |

## 5.5 About, Process, Insights, Contact

- About: purpose, capability, principles, people, compliance/certification yang benar-benar dimiliki.

- How We Work: discovery → survey → engineering → proposal → execution → commissioning → support.

- Insights: Solar 101, IoT field notes, energy efficiency, project learnings, buyer guides.

- Contact: short conversion form, office/service area, hours, WhatsApp, email, privacy notice.

- Partner: supplier, EPC/contractor, architect, farm consultant, property manager; jelaskan model kolaborasi.

# 6. Content System

## Voice & tone

| **ATTRIBUTE**    | **DO**                                         | **AVOID**                             |
|------------------|------------------------------------------------|---------------------------------------|
| Clear            | “Kami menghitung kebutuhan dari profil beban.” | Jargon tanpa penjelasan.              |
| Confident        | “Dirancang, diuji, dan didokumentasikan.”      | Klaim “terbaik” tanpa bukti.          |
| Consultative     | “Kami bantu memilih opsi yang realistis.”      | Tekanan untuk segera membeli.         |
| Technical, human | Jelaskan sistem dengan diagram dan contoh.     | Terlalu akademis atau terlalu kasual. |
| Transparent      | Sebutkan dependency, range, dan batasan.       | Janji ROI/output absolut.             |

## Core microcopy

| **CONTEXT**          | **COPY**                                                                                                                  |
|----------------------|---------------------------------------------------------------------------------------------------------------------------|
| Primary CTA          | Konsultasikan Proyek                                                                                                      |
| Solar CTA            | Hitung Kebutuhan Solar                                                                                                    |
| IoT CTA              | Diskusikan Use Case                                                                                                       |
| Project CTA          | Lihat Cara Kami Bekerja                                                                                                   |
| Form success         | Terima kasih. Tim Aeternova akan meninjau kebutuhan Anda dan menghubungi melalui kanal yang dipilih.                      |
| Upload helper        | Foto lokasi membantu assessment awal. Maks. 5 file; hindari data pribadi atau dokumen sensitif.                           |
| Estimator disclaimer | Hasil awal adalah indikasi, bukan proposal teknis. Kapasitas dan biaya final memerlukan validasi data dan kondisi lokasi. |

## SEO content clusters

| **CLUSTER**   | **EXAMPLE TOPICS**                                                            |
|---------------|-------------------------------------------------------------------------------|
| Solar basics  | Cara menentukan kapasitas; on-grid vs hybrid; battery sizing; roof readiness. |
| Buyer intent  | Harga solar rumah/bisnis; payback factors; instalasi 500 W; maintenance.      |
| IoT use cases | Smart farming irrigation; monitoring listrik; sensor remote; IoT rumah.       |
| Trust         | Checklist vendor; safety; commissioning; warranty; data security.             |
| Local         | Service-area pages hanya untuk area yang benar-benar dilayani.                |

# 7. PRD — Product Requirements

## 7.1 Product goal & scope

Membangun website responsive yang memperkenalkan Aeternova, mengedukasi calon klien, menunjukkan bukti kapabilitas, dan mengubah traffic menjadi qualified consultation leads.

| **IN MVP**                                                                                                                     | **POST-MVP / OPTIONAL**                                                                                                                  |
|--------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------|
| Home, service pages, project listing/detail, about, process, insights, FAQ, contact, CMS, lead form, analytics, SEO, WhatsApp. | Interactive solar estimator, client monitoring login, partner portal, live dashboard demo, multilingual, CRM automation, online booking. |

## 7.2 Functional requirements

| **ID** | **REQUIREMENT**                                                               | **PRIORITY** | **ACCEPTANCE CRITERIA**                                                    |
|--------|-------------------------------------------------------------------------------|--------------|----------------------------------------------------------------------------|
| FR-01  | Responsive public pages and navigation.                                       | Must         | All MVP routes usable at 360, 768, 1024, 1440 px; no horizontal overflow.  |
| FR-02  | CMS-managed services, projects, articles, FAQ, testimonials, global settings. | Must         | Editor can draft, preview, publish, unpublish, and set SEO fields.         |
| FR-03  | Qualified multi-step lead form.                                               | Must         | Validation, consent, spam protection, success state, admin/email delivery. |
| FR-04  | Project filters and detail template.                                          | Must         | Filter by solution/use case; shareable URLs; empty state.                  |
| FR-05  | Article listing/detail with categories.                                       | Must         | Readable content, related content, schema, author/date if used.            |
| FR-06  | WhatsApp conversion.                                                          | Must         | Pre-filled context message; event tracked; phone number managed in CMS.    |
| FR-07  | Media management.                                                             | Must         | Alt text required; WebP/AVIF derivatives; file-size constraints.           |
| FR-08  | Solar estimator.                                                              | Should       | Collect inputs, show indicative range, disclaimer, and lead handoff.       |
| FR-09  | Search.                                                                       | Could        | Search services, projects, and insights with useful no-result state.       |
| FR-10  | Bahasa Indonesia / English.                                                   | Could        | Locale switch, localized slugs/meta, hreflang.                             |

## 7.3 Lead workflow

1.  Visitor selects Solar, IoT, Partnership, or General consultation.

2.  Form reveals relevant questions and validates required inputs.

3.  Submission is stored securely and sent to the assigned channel/CRM.

4.  Visitor receives confirmation plus expected response window.

5.  Team reviews, tags lead quality, assigns PIC, and records follow-up.

6.  Analytics connects form start, step drop-off, submission, and booked assessment.

### Lead data model

| **FIELD GROUP** | **DATA**                                                            |
|-----------------|---------------------------------------------------------------------|
| Identity        | lead_id, created_at, name, company, email, WhatsApp.                |
| Request         | service_type, use_case, location, budget_range optional, timeline.  |
| Solar           | bill_range, PLN_capacity, usage_pattern, goal, property, roof info. |
| IoT             | measure, automate, users, connectivity, integration, environment.   |
| Governance      | consent, source, campaign, status, owner, notes, retention date.    |

## 7.4 CMS content models

| **MODEL**   | **KEY FIELDS**                                                                                          |
|-------------|---------------------------------------------------------------------------------------------------------|
| Service     | title, slug, summary, hero, benefits, features, process, FAQ, CTA, SEO.                                 |
| Project     | title, solution, use case, region, year, challenge, solution, architecture, metrics, gallery, featured. |
| Article     | title, slug, excerpt, body, category, tags, cover, author, publish date, SEO.                           |
| FAQ         | question, answer, category, order, published.                                                           |
| Testimonial | quote, person/company, role, related project, consent, featured.                                        |
| Global      | contact, WhatsApp, service areas, social, default SEO, legal links.                                     |

## 7.5 Non-functional requirements

| **AREA**      | **TARGET / REQUIREMENT**                                                                             |
|---------------|------------------------------------------------------------------------------------------------------|
| Performance   | Core Web Vitals “good”; mobile LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 at p75 target.                        |
| Accessibility | WCAG 2.2 AA target; keyboard, focus, contrast, labels, reduced motion, alt text.                     |
| Security      | HTTPS, validation/sanitization, rate limit, CSRF where relevant, secret management, least privilege. |
| Privacy       | Explicit consent, data minimization, retention policy, deletion request flow, privacy notice.        |
| SEO           | SSR/SSG, canonical, sitemap, robots, metadata, OG, structured data, redirects.                       |
| Reliability   | Graceful form errors, retry-safe submissions, monitoring, backups, rollback plan.                    |
| Browser       | Current + previous major Chrome, Safari, Edge, Firefox; responsive iOS/Android.                      |

## 7.6 Analytics events

| **EVENT**          | **PROPERTIES**                                 |
|--------------------|------------------------------------------------|
| cta_click          | label, page, service, position                 |
| lead_form_start    | service, source                                |
| lead_form_step     | service, step, direction                       |
| lead_submit        | service, source, campaign; no sensitive values |
| whatsapp_click     | page, service, position                        |
| project_view       | project, solution, use_case                    |
| estimator_complete | capacity_band only; no PII                     |
| article_engagement | article, scroll_depth                          |

# 8. Design System

| **VISUAL IDEA** Dark technical foundation + solar lime as the energy signal + cyan for connected intelligence. Gunakan banyak whitespace, grid presisi, rounded corners yang tidak terlalu playful, dan visual data yang terasa nyata. |
|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|

## 8.1 Color tokens

| **TOKEN**    | **HEX**  | **USE**                                |
|--------------|----------|----------------------------------------|
| Ink / 950    | \#121A22 | Primary text, dark background, header. |
| Slate / 850  | \#1D2933 | Surface dark, cards, footer.           |
| Solar / 500  | \#B9E937 | Primary accent, key CTA on dark.       |
| Solar / 100  | \#EFFACF | Accent surface, badges.                |
| Signal / 500 | \#29B8C7 | IoT/data accent, links, charts.        |
| Signal / 100 | \#D9F5F7 | Info surface.                          |
| Cloud / 50   | \#F4F7F2 | Page background alternate.             |
| White        | \#FFFFFF | Primary light surface.                 |
| Text muted   | \#5F6B76 | Secondary copy.                        |
| Border       | \#D9E1DB | Dividers and input borders.            |
| Success      | \#1D8A55 | Positive state.                        |
| Warning      | \#C47A13 | Warning state.                         |
| Error        | \#C23B3B | Error state.                           |

Contrast rule: Solar lime dipakai dengan teks Ink, bukan teks putih. Signal cyan untuk UI IoT/data; jangan menjadikan dua accent berkompetisi pada CTA yang sama.

## 8.2 Typography

| **ROLE**      | **FONT**          | **DESKTOP**  | **MOBILE**   |
|---------------|-------------------|--------------|--------------|
| Display / H1  | Manrope 700       | 56–72 / 1.05 | 40–48 / 1.08 |
| H2            | Manrope 650–700   | 40–48 / 1.1  | 30–36 / 1.15 |
| H3            | Manrope 650       | 26–32 / 1.2  | 22–26 / 1.22 |
| Body L        | Inter 400         | 18 / 1.6     | 17 / 1.55    |
| Body          | Inter 400         | 16 / 1.6     | 16 / 1.55    |
| Small / Label | Inter 500–600     | 12–14 / 1.4  | 12–14 / 1.4  |
| Data / Mono   | IBM Plex Mono 500 | 12–16 / 1.4  | 12–14 / 1.4  |

## 8.3 Spacing, grid & shape

| **TOKEN**     | **VALUE / RULE**                                                              |
|---------------|-------------------------------------------------------------------------------|
| Base unit     | 4 px; preferred rhythm: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.                |
| Container     | Max 1280 px; content 1200 px; side padding 24 mobile, 40 tablet, 64 desktop.  |
| Grid          | 12 columns desktop / 8 tablet / 4 mobile; 24 px gutter desktop, 16 px mobile. |
| Section space | 96–128 px desktop; 64–80 px mobile.                                           |
| Radius        | 8 control; 12 card; 20 feature media; pill only for tags/status.              |
| Shadow        | Minimal; use border and tonal surface. Elevated: 0 16 40 rgba(18,26,34,.12).  |
| Icon          | 2 px stroke, geometric, rounded joins; no mixed icon families.                |

## 8.4 Components

| **COMPONENT**    | **SPECIFICATION**                                                                         |
|------------------|-------------------------------------------------------------------------------------------|
| Header           | 72 px desktop / 64 mobile; transparent over hero then solid; prominent Contact CTA.       |
| Primary button   | 48–52 px height; Solar background + Ink text; 12 px radius; arrow optional.               |
| Secondary button | Transparent; 1 px Ink/white border; clear hover fill.                                     |
| Service card     | Category, title, concise value, 2–3 capabilities, contextual arrow; whole card clickable. |
| Proof metric     | Large mono number, unit, label, methodology/source when required.                         |
| Project card     | 3:2 media, service tag, challenge/outcome summary, region; no fabricated metrics.         |
| Process step     | Number, verb-led title, deliverable, duration range optional.                             |
| Input            | 48 px minimum, persistent label, helper/error below, visible focus ring.                  |
| Tabs / chips     | Filter only; active state does not rely on color alone.                                   |
| Accordion        | 44 px minimum target; only FAQ/supporting details, not primary message.                   |
| Data visual      | Dark grid or light panel, Signal cyan line, Solar highlight for current/optimal.          |

### Component states

- Default, hover, active/pressed, focus-visible, disabled, loading, error, success, empty.

- Motion: 160–220 ms controls; 300–500 ms section reveal; respect prefers-reduced-motion.

- Touch target minimum 44×44 px; focus ring 2 px with offset 2 px.

- Never hide essential copy behind hover; mobile receives equivalent visible interaction.

## 8.5 Imagery & motion

- Use real sites, hands-on engineering, wiring/commissioning, rooftops, farms, equipment, and dashboards.

- Avoid generic “green planet in hands,” excessive sci-fi HUD, or AI visuals that imply nonexistent projects.

- Image treatment: neutral-warm daylight, crisp shadows, restrained saturation, authentic Indonesian context.

- Overlay technical lines/data only if they clarify power flow, sensor connection, or monitored output.

- Hero motion may show energy → sensing → decision, but must remain legible and lightweight.

# 9. UX Flows

## Primary consultation flow

7.  Arrive from search/social/referral.

8.  Understand Aeternova and select Solar or IoT.

9.  Review relevant use case, proof, process, and FAQ.

10. Start contextual assessment form.

11. Submit data and receive clear response expectation.

12. Internal qualification and scheduled discovery/survey.

## Error and edge cases

- No precise electricity data: allow bill-range and “not sure.”

- No project photos: make upload optional.

- Connection loss: preserve form data locally where safe and avoid duplicate submissions.

- Out-of-service area: capture request, communicate limitation, offer remote assessment/partner route if available.

- Custom/unknown request: generic path with free-text plus guided prompts.

- No projects published: hide section cleanly and show methodology/process proof instead.

# 10. Delivery Plan

| **PHASE**        | **OUTPUT**                                                                   | **ESTIMATE** |
|------------------|------------------------------------------------------------------------------|--------------|
| 0\. Alignment    | Brand assets, exact services, proof inventory, legal/contact, content owner. | 2–3 days     |
| 1\. UX & content | Sitemap, wireframes, final copy, form logic, CMS model.                      | 1–2 weeks    |
| 2\. UI system    | Tokens, components, responsive key pages, prototype.                         | 1.5–2 weeks  |
| 3\. Build MVP    | Frontend, CMS, forms, SEO, analytics, content entry.                         | 2–4 weeks    |
| 4\. QA & launch  | Accessibility, performance, browser, content, tracking, redirects.           | 1 week       |
| 5\. Optimize     | Lead quality, funnel analysis, SEO, estimator, case studies.                 | Ongoing      |

## Recommended implementation stack

Framework-agnostic requirement: server-rendered/SEO-friendly frontend, headless CMS or maintainable admin, transactional email/CRM integration, secure storage for uploads, analytics with consent controls, and CDN image optimization. Jika memakai ekosistem yang sudah familiar, Next.js + TypeScript + a headless CMS + managed database adalah pilihan yang masuk akal; keputusan final mengikuti tim, hosting, dan biaya operasional.

## Launch checklist

| **CATEGORY** | **DONE WHEN**                                                                        |
|--------------|--------------------------------------------------------------------------------------|
| Brand        | Logo variants, favicon, palette, fonts, photography rights approved.                 |
| Content      | All claims verified; no lorem ipsum; contacts and legal text final.                  |
| Forms        | Spam, validation, delivery, fallback, privacy consent, duplicate prevention tested.  |
| SEO          | Titles, descriptions, canonicals, sitemap, robots, schema, OG, 404, redirects.       |
| Quality      | Responsive, keyboard, screen reader spot checks, reduced motion, browser matrix.     |
| Performance  | Optimized images/fonts/scripts; CWV checked on representative mobile connection.     |
| Operations   | CMS roles, backups, uptime/errors, analytics dashboard, lead owner and response SLA. |

# 11. Definition of Done & KPIs

## MVP definition of done

- All MVP pages implemented from approved responsive designs.

- CMS publishing and preview work for defined content models.

- Solar/IoT form routes correctly, respects privacy, and is observable end-to-end.

- No critical accessibility, security, analytics, or responsive defects.

- Performance targets measured and documented; exceptions have owners.

- Content owner, lead owner, support/maintenance process, and rollback plan are confirmed.

## Business and product KPIs

| **FUNNEL** | **METRIC**                                                                 |
|------------|----------------------------------------------------------------------------|
| Awareness  | Organic impressions, branded/non-branded sessions, service landing visits. |
| Engagement | Service → project/FAQ CTR, engaged time, article depth.                    |
| Intent     | CTA CTR, form start rate, WhatsApp click rate.                             |
| Conversion | Lead submit rate, completion rate by service, qualified lead rate.         |
| Operations | First-response time, survey booked rate, lead-to-proposal rate.            |
| Quality    | Form errors, Core Web Vitals, uptime, accessibility regressions.           |

# 12. Open Decisions Before Design Freeze

13. Confirm exact logo file, logo safe area, and final brand color codes.

14. Confirm legal company name, service area, office/contact details, and response hours.

15. Define solar installation scope: geography, minimum project, brands, permits, warranty, financing.

16. Define IoT boundary: hardware sourcing, custom firmware, cloud/dashboard, integration, support SLA.

17. Inventory real proof: projects, photos, metrics, certifications, partners, team credentials.

18. Choose CMS owner, lead destination/CRM, hosting, analytics, and privacy policy owner.

19. Decide whether launch is Bahasa Indonesia only or bilingual.

20. Approve whether estimator ships in MVP or phase two.

| **RECOMMENDED LAUNCH STRATEGY** Mulai dengan website Indonesia-first, 7 menu utama, 2 contextual lead paths, minimal 3 case studies yang benar-benar valid, dan CMS ringan. Tambahkan estimator setelah data harga, kapasitas, serta qualification rules stabil. |
|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|

# Appendix — Homepage Content Order

| **\#** | **BLOCK**         | **GOAL**                          |
|--------|-------------------|-----------------------------------|
| 1      | Header            | Navigate + contact                |
| 2      | Hero              | Positioning + first conversion    |
| 3      | Trust strip       | Reduce immediate doubt            |
| 4      | Solar & IoT       | Clarify offer                     |
| 5      | Use cases         | Enable self-selection             |
| 6      | Why Aeternova     | Differentiate                     |
| 7      | Process           | Make engagement predictable       |
| 8      | Featured projects | Provide proof                     |
| 9      | Estimator teaser  | Capture intent                    |
| 10     | Insights / FAQ    | Educate and resolve objections    |
| 11     | Final CTA         | Convert                           |
| 12     | Footer            | Trust, legal, contact, navigation |
