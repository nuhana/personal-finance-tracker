"use client";

import {
  ChartNoAxesCombined,
  CircleHelp,
  LayoutDashboard,
  ReceiptText,
  Search,
  Settings,
  Wallet,
} from "lucide-react";

import { LogoutButton } from "@/components/layout/LogoutButton";
import { NavItem } from "@/components/layout/NavItem";

type SidebarProps = {
  user: { name?: string | null; email?: string | null };
};

// "Nuha Najah" -> "NN", "sam@example.com" -> "S"
function initials(user: SidebarProps["user"]) {
  const source = user.name?.trim() || user.email || "?";
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Wallet",
    href: "/wallet",
    icon: Wallet,
  },
  {
    name: "Transactions",
    href: "/transactions",
    icon: ReceiptText,
  },
  {
    name: "Analytics",
    href: "/analytics",
    icon: ChartNoAxesCombined,
  },
  {
    name: "Search",
    href: "/search",
    icon: Search,
  },
];

const secondaryNavigation = [
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
  },
  {
    name: "Help",
    href: "/help",
    icon: CircleHelp,
  },
];

export function Sidebar({ user }: SidebarProps) {
  return (
    <aside className="flex w-64 shrink-0 flex-col justify-between rounded-r-3xl border-r bg-white p-4 shadow-sm">
      <div>
        <div className="mb-6 flex items-center gap-3 p-3">
          <div
            aria-hidden
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-600"
          >
            {initials(user)}
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-semibold text-slate-800">
              {user.name || "My account"}
            </h3>

            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
        </div>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavItem
                key={item.href}
                icon={<Icon className="size-5" />}
                label={item.name}
                href={item.href}
              />
            );
          })}
        </nav>
      </div>

      <nav className="space-y-2 border-t border-slate-100 pt-4">
        {secondaryNavigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavItem
              key={item.href}
              icon={<Icon className="size-5" />}
              label={item.name}
              href={item.href}
            />
          );
        })}

        <LogoutButton />
      </nav>
    </aside>
  );
}
