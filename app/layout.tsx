import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Autonomous Job Hunter Agent",
  description: "AI-powered job search assistant for NLP, LLM, Generative AI, Data Scientist, and Big Data roles."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
