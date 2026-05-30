import type { Metadata } from "next";
import { Suspense } from "react";
import { Toaster } from "sonner";
import { NavigationLoading } from "@/components/layout/navigation-loading";
import "./globals.css";

export const metadata: Metadata = {
  title: "ApplyPilot: Job & Internship Tracker",
  description: "Track internship and job applications, interviews, contacts, documents, and analytics."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Suspense fallback={null}>
          <NavigationLoading />
        </Suspense>
        {children}
        <Toaster richColors closeButton />
      </body>
    </html>
  );
}
