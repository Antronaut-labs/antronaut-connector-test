import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export type TopbarLayoutProps = {
  appName: string;
  navItems: { label: string; href: string }[];
  user?: { initials: string; name: string };
  children: React.ReactNode;
};

export function TopbarLayout({
  appName,
  navItems,
  user,
  children,
}: TopbarLayoutProps) {
  return (
    <div
      className="min-h-screen"
      style={{ background: "var(--color-bg)", color: "var(--color-fg)" }}
    >
      <header
        className="flex items-center justify-between px-spacing-lg py-spacing-md"
        style={{
          borderBottom: "1px solid var(--color-border)",
          background: "var(--color-bg)",
        }}
      >
        <div className="flex items-center gap-spacing-lg">
          <span
            className="text-lg font-semibold tracking-tight"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            {appName}
          </span>
          <nav className="flex items-center gap-spacing-sm">
            {navItems.map((n) => (
              <Button asChild key={n.href} variant="ghost" size="sm">
                <a href={n.href}>{n.label}</a>
              </Button>
            ))}
          </nav>
        </div>
        {user ? (
          <Avatar>
            <AvatarFallback
              style={{
                background: "var(--color-muted)",
                color: "var(--color-fg)",
              }}
            >
              {user.initials}
            </AvatarFallback>
          </Avatar>
        ) : null}
      </header>
      <main className="p-spacing-lg">{children}</main>
    </div>
  );
}

export default TopbarLayout;
