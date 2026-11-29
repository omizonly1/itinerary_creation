"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, PlusCircle, Settings } from "lucide-react";
import type { CompanyProfile } from "@/lib/types";

interface AppHeaderProps {
  brand: CompanyProfile;
}

export function AppHeader({ brand }: AppHeaderProps) {
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/itineraries/new", label: "New Itinerary", icon: PlusCircle },
    { href: "/settings", label: "Brand Settings", icon: Settings },
  ];

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#e8dfd9] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3.5 group">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#eadfd8] bg-white p-1 shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={brand.logoUrl}
              alt={brand.name}
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif text-lg font-bold tracking-tight text-[#181412] group-hover:text-[#a65e46] transition-colors">
                {brand.name}
              </span>
              <span
                className="hidden sm:inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white"
                style={{ backgroundColor: brand.primaryColor }}
              >
                Itinerary Studio
              </span>
            </div>
            <p className="text-xs text-[#6f645d]">{brand.tagline}</p>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                  active
                    ? "text-white shadow-xs"
                    : "text-[#4c433e] hover:bg-[#f4ede9] hover:text-[#181412]"
                }`}
                style={
                  active ? { backgroundColor: brand.primaryColor } : undefined
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

