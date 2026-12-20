import type { Metadata } from "next";
import { StyleLab } from "@/components/style/StyleLab";

export const metadata: Metadata = {
  title: "Style Lab",
  robots: { index: false, follow: false },
};

export default function StyleLabPage() {
  return <StyleLab />;
}
