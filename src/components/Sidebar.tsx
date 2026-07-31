"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, FolderKanban, Files, UserRound, LogOut } from "lucide-react";
import SidebarLayout from "@/components/templates/dashboard.sidebar_layout";
import type { SidebarItem } from "@/components/templates/dashboard.sidebar_layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Button from "@/components/ui/button";

export interface SidebarProps {
  children: React.ReactNode;
  userName?: string;
  userEmail?: string;
  avatarUrl?: string;
  onLogout?: () => void;
}

const NAV_LINKS: { label: string; href: string; icon: React.ElementType }[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Files", href: "/files", icon: Files },
  { label: "Account", href: "/account", icon: UserRound },
];

function getInitials(name?: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  const initials = parts.slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "");
  return initials.join("") || "?";
}

export default function Sidebar({
  children,
  userName = "Customer",
  userEmail,
  avatarUrl,
  onLogout,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const items: SidebarItem[] = NAV_LINKS.map(({ label, href }) => ({
    label,
    href,
    active: pathname === href || (href !== "/dashboard" && pathname?.startsWith(href)),
  }));

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      router.push("/login");
    }
  };

  const footer = (
    <div className="flex items-center gap-3 rounded-[var(--radius-md)] p-2">
      <Avatar>
        <AvatarImage src={avatarUrl} />
        <AvatarFallback>{getInitials(userName)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[var(--color-fg)]">{userName}</p>
        {userEmail ? (
          <p className="truncate text-xs text-[var(--color-muted-foreground)]">{userEmail}</p>
        ) : null}
      </div>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Log out"
        onClick={handleLogout}
        className="shrink-0"
      >
        <LogOut className="h-4 w-4" />
      </Button>
    </div>
  );

  return (
    <SidebarLayout appName="Antronaut Portal" items={items} footer={footer}>
      {children}
    </SidebarLayout>
  );
}