import type { Metadata } from "next";
import { Editor } from "../../../components/editor";
export const metadata: Metadata = {
  title: "Shared Solar Design",
  robots: { index: false, follow: false },
};
export default async function Share({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <Editor shareToken={token} />;
}
