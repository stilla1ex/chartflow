import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Animation Editor | ChartFlow",
};

export default function EditorProjectLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
