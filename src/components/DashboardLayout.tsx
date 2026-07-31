"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, LogOut, Building2 } from "lucide-react";
import SidebarLayout from "@/components/templates/dashboard.sidebar_layout";
import type { SidebarItem } from "@/components/templates/dashboard.sidebar_layout";
import Button from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

interface DashboardUser {
  name: string;
  email?: string;
  initials?: string;
  companyName?: string;
}

export interface DashboardLayoutProps {
  children: React.ReactNode;
  user?: DashboardUser;
  onLogout?: () => void;
}

interface NavLink {
  label: string;
  href: string;
}

const NAV_LINKS: NavLink[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Projects", href: "/projects" },
  { label: "Files", href: "/files" },
  { label: "Account", href: "/account" },
];

function isActivePath(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(user?: DashboardUser): string {
  if (user?.initials) return user.initials;
  if (user?.name) {
    return user.name
      .split(" ")
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase();
  }
  return "U";
}

export default function DashboardLayout({
  children,
  user,
  onLogout,
}: DashboardLayoutProps): React.ReactElement {
  const pathname = usePathname();

  const items: SidebarItem[] = NAV_LINKS.map((link) => ({
    label: link.label,
    href: link.href,
    active: isActivePath(pathname, link.href),
  }));

  const footer = user ? (
    <div className="flex flex-col gap-3">
      <Separator />
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarFallback>{getInitials(user)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-[var(--color-fg)]">
            {user.name}
          </p>
          {user.email ? (
            <p className="truncate text-xs text-[var(--color-muted-fg)]">
              {user.email}
            </p>
          ) : null}
        </div>
      </div>
      {onLogout ? (
        <Button
          variant="outline"
          size="sm"
          onClick={onLogout}
          className="w-full justify-center gap-2"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </Button>
      ) : null}
    </div>
  ) : undefined;

  return (
    <SidebarLayout appName="Antronaut" items={items} footer={footer}>
      <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4 md:hidden">
        <div className="flex items-center gap-2">
          <Building2
            className="h-5 w-5 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          {user?.companyName ? (
            <span className="text-sm font-medium text-[var(--color-fg)]">
              {user.companyName}
            </span>
          ) : (
            <span className="text-sm font-medium text-[var(--color-fg)]">
              Antronaut
            </span>
          )}
        </div>
        <Sheet>
          <SheetTrigger>
            <Button
              variant="outline"
              size="sm"
              aria-label="Open navigation menu"
              className="gap-2"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              Menu
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
              <SheetTitle>Antronaut</SheetTitle>
            </SheetHeader>
            <nav className="mt-6 flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => {
                const active = isActivePath(pathname, link.href);
                return (
                  <SheetClose key={link.href}>
                    <Link
                      href={link.href}
                      className={
                        active
                          ? "block w-full rounded-[var(--radius-md)] bg-[var(--color-primary)] px-3 py-2 text-sm font-medium text-[var(--color-primary-fg)]"
                          : "block w-full rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium text-[var(--color-fg)] hover:bg-[var(--color-muted)]"
                      }
                      aria-current={active ? "page" : undefined}
                    >
                      {link.label}
                    </Link>
                  </SheetClose>
                );
              })}
            </nav>
            {user ? (
              <div className="mt-8 flex flex-col gap-3">
                <Separator />
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{getInitials(user)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[var(--color-fg)]">
                      {user.name}
                    </p>
                    {user.email ? (
                      <p className="truncate text-xs text-[var(--color-muted-fg)]">
                        {user.email}
                      </p>
                    ) : null}
                  </div>
                </div>
                {onLogout ? (
                  <SheetClose>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onLogout}
                      className="w-full justify-center gap-2"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Sign out
                    </Button>
                  </SheetClose>
                ) : null}
              </div>
            ) : null}
          </SheetContent>
        </Sheet>
      </div>
      <div className="pt-4 md:pt-0">{children}</div>
    </SidebarLayout>
  );
}