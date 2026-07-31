import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export type SidebarItem = { label: string; href: string; active?: boolean };

export type SidebarLayoutProps = {
  appName: string;
  items: SidebarItem[];
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export function SidebarLayout({
  appName,
  items,
  children,
  footer,
}: SidebarLayoutProps) {
  return (
    <div
      className="grid min-h-screen grid-cols-[16rem_1fr]"
      style={{ background: "var(--color-bg)", color: "var(--color-fg)" }}
    >
      <aside
        className="flex flex-col gap-spacing-md p-spacing-md"
        style={{
          background: "var(--color-muted)",
          borderRight: "1px solid var(--color-border)",
        }}
      >
        <div
          className="text-lg font-semibold tracking-tight"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          {appName}
        </div>
        <Separator />
        <nav className="flex flex-col gap-spacing-xs">
          {items.map((it) => (
            <Button
              asChild
              key={it.href}
              variant={it.active ? "default" : "ghost"}
              className="justify-start"
            >
              <a href={it.href}>{it.label}</a>
            </Button>
          ))}
        </nav>
        <div className="mt-auto">{footer}</div>
      </aside>
      <main className="p-spacing-lg">{children}</main>
    </div>
  );
}

export default SidebarLayout;
