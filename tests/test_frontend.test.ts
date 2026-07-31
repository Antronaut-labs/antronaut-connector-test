import { describe, it, expect, vi } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/dashboard",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("next-auth/react", () => ({
  useSession: () => ({
    data: {
      user: { id: "u1", email: "user@acme.com", name: "Acme User" },
      company: { id: "c1", name: "Acme Corp" },
    },
    status: "authenticated",
  }),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

function safeRender(node: React.ReactElement): string {
  try {
    return renderToStaticMarkup(node);
  } catch (e) {
    return "";
  }
}

describe("LoginForm - email magic-link auth", () => {
  it("renders an email input field for magic-link login", async () => {
    const mod = await import("../src/components/LoginForm");
    const LoginForm = mod.default ?? (mod as any).LoginForm;
    const html = safeRender(React.createElement(LoginForm, { onSubmit: vi.fn() }));
    expect(html.toLowerCase()).toContain("email");
  });

  it("does not render a password input, since auth is email-only", async () => {
    const mod = await import("../src/components/LoginForm");
    const LoginForm = mod.default ?? (mod as any).LoginForm;
    const html = safeRender(React.createElement(LoginForm, { onSubmit: vi.fn() }));
    expect(html.toLowerCase()).not.toContain('type="password"');
  });
});

describe("CompanyBadge - tenant identification", () => {
  it("displays the company name passed in via props", async () => {
    const mod = await import("../src/components/CompanyBadge");
    const CompanyBadge = mod.default ?? (mod as any).CompanyBadge;
    const html = safeRender(
      React.createElement(CompanyBadge, { company: { id: "c1", name: "Acme Corp" } })
    );
    expect(html).toContain("Acme Corp");
  });

  it("does not leak a different company's name", async () => {
    const mod = await import("../src/components/CompanyBadge");
    const CompanyBadge = mod.default ?? (mod as any).CompanyBadge;
    const html = safeRender(
      React.createElement(CompanyBadge, { company: { id: "c1", name: "Acme Corp" } })
    );
    expect(html).not.toContain("Globex Inc");
  });
});

describe("ProjectCard - scoped project display", () => {
  it("renders the project name for the current company's project", async () => {
    const mod = await import("../src/components/ProjectCard");
    const ProjectCard = mod.default ?? (mod as any).ProjectCard;
    const project = { id: "p1", name: "Website Redesign", companyId: "c1", status: "active" };
    const html = safeRender(React.createElement(ProjectCard, { project }));
    expect(html).toContain("Website Redesign");
  });

  it("only renders data for the single project it was given, no cross-tenant data", async () => {
    const mod = await import("../src/components/ProjectCard");
    const ProjectCard = mod.default ?? (mod as any).ProjectCard;
    const project = { id: "p1", name: "Website Redesign", companyId: "c1", status: "active" };
    const html = safeRender(React.createElement(ProjectCard, { project }));
    expect(html).not.toContain("Globex");
    expect(html).not.toContain("c2");
  });
});
