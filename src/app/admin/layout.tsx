import Link from "next/link";
import type { ReactNode } from "react";
import { DPMM_LOGO_DATA_URI } from "@/lib/logo";
import { SignOutButton } from "@/modules/auth/sign-out-button";

const navItems = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/members", label: "Members" },
  { href: "/admin/invoices", label: "Invoices" },
  { href: "/admin/notifications", label: "Notifications" },
  { href: "/admin/marketplace", label: "Marketplace" },
  { href: "/admin/buletin", label: "Bulletin" },
  { href: "/admin/direktori", label: "Directory" },
  { href: "/admin/account", label: "Account" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-[#002060] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/admin" className="flex items-center gap-2 text-base font-bold tracking-tight">
            <img
              src={DPMM_LOGO_DATA_URI}
              alt="DPMM Kedah logo"
              width={40}
              height={40}
              className="h-10 w-10 rounded-full border border-white/30 bg-white object-cover"
            />
            <span>DPMM Admin</span>
          </Link>
          <div className="flex min-w-0 items-center gap-2">
            <nav className="flex flex-wrap items-center gap-1 sm:gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-md px-2 py-1.5 text-xs font-medium text-white/90 transition hover:bg-white/10 hover:text-white sm:px-3 sm:text-sm"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <SignOutButton className="shrink-0 border-white/60 text-white" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
