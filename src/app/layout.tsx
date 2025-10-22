import "./globals.css";
import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
export const metadata: Metadata = {
  title: "RUSHDRAW - Case Opening Simulator",
  description: "Open virtual cases and collect rare items.",
  themeColor: "#121212",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body><AppShell>{children}</AppShell></body></html>
  );
}

/* Home page moved to src/app/page.tsx
   The app router expects one default export per file: layout.tsx should export only the RootLayout.
   Move the Home component into src/app/page.tsx as the default export for the home route.
*/
