"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/portal", label: "Utama" },
  { href: "/portal/marketplace", label: "Marketplace" },
  { href: "/portal/buletin", label: "Buletin" },
  { href: "/portal/direktori", label: "Direktori" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto grid max-w-md grid-cols-4">
        {tabs.map((tab) => {
          const active =
            tab.href === "/portal"
              ? pathname === "/portal"
              : pathname.startsWith(tab.href);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center py-3 text-xs font-medium transition ${
                active
                  ? "text-[#002060] border-t-2 border-[#DC2626]"
                  : "text-slate-500 hover:text-[#002060]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default BottomNav;
