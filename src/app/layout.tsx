import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GetJobCV — Free CV Builder, Cover Letter & ATS Resume Scanner",
  description:
    "Build an executive, ATS-approved CV and cover letter in minutes. Scan your resume against any job advert and download clean PDFs free.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
