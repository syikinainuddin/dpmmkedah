"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/portal", label: "Home", icon: "⌂" },
  { href: "/portal/direktori", label: "Direktori", icon: "⌕" },
  { href: "/portal/marketplace?new=1", label: "Post", icon: "+", primary: true },
  { href: "/portal/buletin", label: "Buletin", icon: "✉" },
  { href: "/portal/marketplace", label: "Pasar", icon: "⊞" },
];

export function PortalBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden">
      <div className="mx-auto flex h-16 max-w-md items-center justify-around px-2">
        {navItems.map((item) => {
          const active = pathname === item.href.split("?")[0];
          if (item.primary) {
            return (
              <Link
                key={item.label}
                href={item.href}
                className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-[#002060] text-2xl font-bold text-white shadow-lg ring-4 ring-white transition active:scale-95"
                aria-label="Siar iklan baharu"
              >
                {item.icon}
              </Link>
            );
          }
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 px-2 text-xs font-medium ${
                active ? "text-[#002060]" : "text-slate-500"
              }`}
            >
              <span className="text-lg leading-none">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
