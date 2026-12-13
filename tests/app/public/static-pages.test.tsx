import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@clerk/nextjs", () => ({
  SignIn: () => <div data-testid="clerk-sign-in" />,
  SignUp: () => <div data-testid="clerk-sign-up" />,
}));

import AboutPage, {
  metadata as aboutMetadata,
} from "@/app/(public)/about/page";
import PostNotFound from "@/app/(public)/blog/[slug]/not-found";
import PublicLayout from "@/app/(public)/layout";
import McpPage, { metadata as mcpMetadata } from "@/app/(public)/mcp/page";
import PrivacyPage, {
  metadata as privacyMetadata,
} from "@/app/(public)/privacy/page";
import SignInPage, {
  metadata as signInMetadata,
  generateStaticParams as signInParams,
} from "@/app/(public)/sign-in/[[...sign-in]]/page";
import SignUpPage, {
  metadata as signUpMetadata,
  generateStaticParams as signUpParams,
} from "@/app/(public)/sign-up/[[...sign-up]]/page";
import NotFound from "@/app/not-found";
import { TOOL_CATALOG } from "@/mcp/tool-catalog";

describe("public layout", () => {
  it("frames the page with the header, main and footer, and no auth UI", () => {
    render(
      <PublicLayout>
        <p>Content</p>
      </PublicLayout>,
    );
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveTextContent("Content");
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.queryByText(/sign in/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Admin" })).toHaveAttribute(
      "href",
      "/admin",
    );
  });
});

describe("about page", () => {
  it("introduces the author with links, skills and projects", () => {
    const { container } = render(<AboutPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Hi, I'm Patrick" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Calgary, Alberta")).toBeInTheDocument();
    const github = screen.getByRole("link", { name: /^GitHub/ });
    expect(github).toHaveAttribute("href", "https://github.com/pmacdon15");
    expect(github).toHaveAttribute("rel", "me noopener");
    expect(screen.getByText("Next.js")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Landscape Friend/ }),
    ).toHaveAttribute("href", "https://landscapefriend.com");
    const jsonLd = container.querySelector(
      'script[type="application/ld+json"]',
    );
    expect(jsonLd?.textContent).toContain('"ProfilePage"');
  });

  it("has its own title and canonical URL", () => {
    expect(aboutMetadata.title).toBe("About");
    expect(aboutMetadata.alternates).toEqual({ canonical: "/about" });
  });
});

describe("privacy page", () => {
  it("says what's collected, who processes it and how to delete it", () => {
    render(<PrivacyPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Privacy Policy" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Last updated: December 13, 2026"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/don't sell your data, and we don't use it to train AI/),
    ).toBeInTheDocument();
    for (const name of [
      "What we collect",
      "How we use it",
      "AI assistants and the MCP connector",
      "Service providers",
      "Retention and deletion",
      "Contact",
    ]) {
      expect(
        screen.getByRole("heading", { level: 2, name }),
      ).toBeInTheDocument();
    }
    for (const vendor of ["Clerk", "Neon", "Vercel"]) {
      expect(screen.getByText(vendor)).toBeInTheDocument();
    }
    const emails = screen.getAllByRole("link", { name: "patrick@patmac.ca" });
    expect(emails).toHaveLength(2);
    for (const email of emails) {
      expect(email).toHaveAttribute("href", "mailto:patrick@patmac.ca");
    }
    expect(
      screen.getByRole("link", { name: "connector guide" }),
    ).toHaveAttribute("href", "/mcp");
  });

  it("is a plain (not async) page with its own title and canonical URL", () => {
    expect(PrivacyPage()).not.toBeInstanceOf(Promise);
    expect(privacyMetadata.title).toBe("Privacy Policy");
    expect(privacyMetadata.alternates).toEqual({ canonical: "/privacy" });
  });
});

describe("MCP connector page", () => {
  it("shows the server URL, who can do what and how to connect Claude", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://blogs.example.com");
    render(<McpPage />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Connect Blogs to your AI assistant",
      }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("mcp-server-url")).toHaveTextContent(
      "https://blogs.example.com/api/mcp",
    );
    const who = screen.getByRole("region", { name: "Who can do what" });
    expect(within(who).getByText("search_published_posts")).toBeInTheDocument();
    expect(within(who).getByText("whoami")).toBeInTheDocument();
    const claude = screen.getByRole("region", { name: "Connect in Claude" });
    expect(within(claude).getAllByRole("listitem")).toHaveLength(4);
    expect(claude).toHaveTextContent("Add custom connector");
    expect(claude).toHaveTextContent("Google Antigravity");
    expect(
      screen.getByRole("link", { name: "privacy policy" }),
    ).toHaveAttribute("href", "/privacy");
    expect(
      screen.getByRole("link", { name: "patrick@patmac.ca" }),
    ).toHaveAttribute("href", "mailto:patrick@patmac.ca");
  });

  it("lists every tool, split into reads and changes", () => {
    render(<McpPage />);
    const reads = screen.getByRole("region", { name: "Reads" });
    const changes = screen.getByRole("region", { name: "Makes changes" });
    for (const tool of TOOL_CATALOG) {
      const group = tool.readOnly ? reads : changes;
      const item = within(group).getByText(tool.name).closest("li");
      expect(item).toHaveTextContent(tool.description);
      expect(item).toHaveTextContent(
        tool.adminOnly ? "Admin only" : "Anyone signed in",
      );
    }
    expect(
      within(reads).getAllByRole("listitem").length +
        within(changes).getAllByRole("listitem").length,
    ).toBe(TOOL_CATALOG.length);
    expect(within(changes).getByText("delete_post")).toBeInTheDocument();
    expect(within(reads).queryByText("delete_post")).not.toBeInTheDocument();
  });

  it("is a plain (not async) page with its own title and canonical URL", () => {
    expect(McpPage()).not.toBeInstanceOf(Promise);
    expect(mcpMetadata.title).toBe("MCP connector");
    expect(mcpMetadata.alternates).toEqual({ canonical: "/mcp" });
  });
});

describe("not found pages", () => {
  it("renders the global 404 in the public frame", () => {
    render(<NotFound />);
    expect(
      screen.getByRole("heading", { level: 1, name: "This page wandered off" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to the blog" }),
    ).toHaveAttribute("href", "/");
  });

  it("renders the missing-post page", () => {
    render(<PostNotFound />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Post not found" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Browse all posts" }),
    ).toHaveAttribute("href", "/");
  });
});

describe("auth pages", () => {
  it("prerender only their catch-all root", () => {
    expect(signInParams()).toEqual([{ "sign-in": [] }]);
    expect(signUpParams()).toEqual([{ "sign-up": [] }]);
  });

  it("render Clerk's sign-in and sign-up", () => {
    render(<SignInPage />);
    expect(screen.getByTestId("clerk-sign-in")).toBeInTheDocument();
    render(<SignUpPage />);
    expect(screen.getByTestId("clerk-sign-up")).toBeInTheDocument();
  });

  it("mark auth pages noindex", () => {
    expect(signInMetadata).toEqual({
      title: "Sign in",
      robots: { index: false, follow: false },
    });
    expect(signUpMetadata).toEqual({
      title: "Sign up",
      robots: { index: false, follow: false },
    });
  });
});
