"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import {
  LayoutDashboard,
  Menu,
  ReceiptText,
  Settings,
  Wallet,
  X,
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

// Only pages that exist. Analytics, Search and Help come back here when
// their pages are built.
const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Wallet", href: "/wallet", icon: Wallet },
  { name: "Transactions", href: "/transactions", icon: ReceiptText },
];

const secondaryNavigation = [
  { name: "Settings", href: "/settings", icon: Settings },
];

function NavList({ items }: { items: typeof navigation }) {
  return items.map((item) => {
    const Icon = item.icon;

    return (
      <NavItem
        key={item.href}
        icon={<Icon className="size-5" />}
        label={item.name}
        href={item.href}
      />
    );
  });
}

// Shared by the desktop sidebar and the phone menu.
function SidebarContent({ user }: SidebarProps) {
  return (
    <>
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

        <nav aria-label="Main" className="space-y-2">
          <NavList items={navigation} />
        </nav>
      </div>

      <nav
        aria-label="Account"
        className="space-y-2 border-t border-slate-100 pt-4"
      >
        <NavList items={secondaryNavigation} />

        <LogoutButton />
      </nav>
    </>
  );
}

// Desktop (md and up): a fixed column. Phones: a top bar whose menu button
// opens the same links in a drawer, so the content gets the full width.
export function Sidebar({ user }: SidebarProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close the drawer once a link has navigated.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between overflow-y-auto rounded-r-3xl border-r bg-white p-4 shadow-sm md:flex">
        <SidebarContent user={user} />
      </aside>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <header className="sticky top-0 z-40 flex items-center justify-between border-b bg-white/90 px-4 py-3 backdrop-blur md:hidden">
          <span className="font-semibold text-slate-800">Finance Tracker</span>

          <Dialog.Trigger
            aria-label="Open menu"
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
          >
            <Menu className="size-5" />
          </Dialog.Trigger>
        </header>

        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30 md:hidden" />
          <Dialog.Popup className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col justify-between overflow-y-auto bg-white p-4 shadow-xl outline-none md:hidden">
            <Dialog.Title className="sr-only">Menu</Dialog.Title>

            <Dialog.Close
              aria-label="Close menu"
              className="absolute top-4 right-4 rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X className="size-5" />
            </Dialog.Close>

            <SidebarContent user={user} />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
