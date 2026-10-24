import type { Metadata } from "next";
import { Editor } from "../../../components/editor";
export const metadata: Metadata = {
  title: "Your Solar Design",
  robots: { index: false, follow: false },
};
export default async function Project({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <Editor projectId={projectId} />;
}
