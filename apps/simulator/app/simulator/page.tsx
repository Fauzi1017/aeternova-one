import type { Metadata } from "next";
import { Editor } from "../../components/editor";
export const metadata: Metadata = {
  title: "Solar Simulator",
  robots: { index: false, follow: true },
};
export default function Simulator() {
  return <Editor />;
}
