export type AnalyticsEvent =
  | "cta_click"
  | "lead_form_start"
  | "lead_form_step"
  | "lead_submit"
  | "whatsapp_click"
  | "project_view"
  | "estimator_complete"
  | "article_engagement";
type Properties = {
  service?: string;
  source?: string;
  step?: number;
  direction?: string;
  label?: string;
  page?: string;
  position?: string;
  project?: string;
  solution?: string;
  use_case?: string;
  capacity_band?: string;
  article?: string;
  scroll_depth?: number;
};
// No-op by default. Connect only after consent; never include form contents or PII.
export function track(event: AnalyticsEvent, properties: Properties) {
  void event;
  void properties;
}
