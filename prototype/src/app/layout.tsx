import type { Metadata, Viewport } from "next";
import { Suspense, type ReactNode } from "react";
import { DemoBar } from "@/components/demo-bar.tsx";
import { StoreProvider } from "@/lib/store.tsx";
import "./globals.css";

export const metadata: Metadata = {
  title: "AfrikaBurn Containers · clickable demo",
  description: "A clickable demo of the AfrikaBurn Container App for product owners. Sample data only: nothing is saved or sent, except feedback you choose to send.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-ZA">
      <body>
        <StoreProvider>
          <Suspense>
            <DemoBar />
            <main className="stage">{children}</main>
          </Suspense>
        </StoreProvider>
      </body>
    </html>
  );
}
