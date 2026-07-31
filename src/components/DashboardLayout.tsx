"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import SidebarLayout from "@/components/templates/dashboard.sidebar_layout";
import type { SidebarItem } from "@/components/templates/dashboard.sidebar_layout";
import Button from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export interface DashboardLayoutProps {
  children: React.ReactNode;
  userName?: string;
  userEmail?: string;
}

const NAV_LINKS: { label: string; href: string }[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Projects", href: "/projects" },
  { label: "Files", href: "/files" },
  { label: "Settings", href: "/settings" },
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function DashboardLayout({
  children,
  userName = "Customer",
  userEmail,
}: DashboardLayoutProps): React.JSX.Element {
  const pathname = usePathname();

  const items: SidebarItem[] = NAV_LINKS.map((link) => {
    const isActive =
      pathname === link.href ||
      (link.href !== "/dashboard" && !!pathname && pathname.startsWith(link.href));
    return { label: link.label, href: link.href, active: isActive };
  });

  const initials = getInitials(userName);

  return (
    <SidebarLayout
      appName="Antronaut Portal"
      items={items}
      footer={
        <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] p-3">
          <Avatar>
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[var(--color-fg)]">
              {userName}
            </p>
            {userEmail ? (
              <p className="truncate text-xs text-[var(--color-muted-foreground)]">
                {userEmail}
              </p>
            ) : null}
          </div>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Sign out"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.location.href = "/login";
              }
            }}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      }
    >
      <div className="w-full max-w-full overflow-x-hidden">{children}</div>
    </SidebarLayout>
  );
}