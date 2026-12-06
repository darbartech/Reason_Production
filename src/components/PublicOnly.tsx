"use client";

import { usePathname } from "next/navigation";

// Routes that render on their own, without the public-site chrome.
// /reasons_portal/admin_1593 — staff screens; /enquiry — standalone logo + form landing page.
const BARE_ROUTES = ["/reasons_portal/admin_1593", "/enquiry"];

export default function PublicOnly({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isBare = BARE_ROUTES.some(
    (route) => pathname === route || pathname?.startsWith(`${route}/`)
  );
  if (isBare) return null;
  return <>{children}</>;
}
