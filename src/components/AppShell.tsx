"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import SideDrawer from "@/components/SideDrawer";
import { useAuth } from "@/lib/useAuth";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();

  // why: compute sync auth once on first render so we don't redirect-loop
  const initialAuthed =
    typeof window !== "undefined" && !!window.localStorage.getItem("token");

  const [authed, setAuthed] = useState<boolean>(initialAuthed);

  useEffect(() => {
    setAuthed(!!token);
  }, [token]);

  const pathname = usePathname();
  const router = useRouter();

  // one-way redirects to avoid ping-pong
  useEffect(() => {
    if (pathname === "/login") {
      if (authed) router.replace("/unbox");
      return;
    }
    if (!authed) router.replace("/login");
  }, [authed, pathname, router]);

  const showChrome = pathname !== "/login" ? authed : true;

  return (
    <div style={{ display: "flex" }}>
      {showChrome && <SideDrawer />}
      <div style={{ flex: 1, minHeight: "100vh" }}>
        {showChrome && <Header />}
        <main style={{ padding: 24 }}>{children}</main>
      </div>
    </div>
  );
}