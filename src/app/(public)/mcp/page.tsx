import type { Metadata } from "next";
import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/about";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";
import { MCP_PATH } from "@/mcp/http";
import { TOOL_CATALOG } from "@/mcp/tool-catalog";

const description = `Connect ${SITE_NAME} to Claude or any MCP client: the server URL, who can do what, and every tool.`;

export const metadata: Metadata = {
  title: "MCP connector",
  description,
  alternates: { canonical: "/mcp" },
  openGraph: {
    type: "website",
    title: `${SITE_NAME} MCP connector`,
    description,
    url: "/mcp",
  },
  twitter: {
    card: "summary",
    title: `${SITE_NAME} MCP connector`,
    description,
  },
};

const TOOL_GROUPS = [
  {
    id: "reads",
    name: "Reads",
    tools: TOOL_CATALOG.filter((tool) => tool.readOnly),
  },
  {
    id: "changes",
    name: "Makes changes",
    tools: TOOL_CATALOG.filter((tool) => !tool.readOnly),
  },
];

const OPEN_TOOLS = TOOL_CATALOG.filter((tool) => !tool.adminOnly);

const linkClass =
  "font-medium text-brand-700 underline underline-offset-2 hover:text-brand-800";

/*
 * The public guide to the blog's MCP server, for AI connector directories.
 * Reads nothing from the request or the database: builds fully static (○).
 * The server URL comes from the site's configured origin, like canonical URLs.
 */
export default function McpPage() {
  const serverUrl = absoluteUrl(MCP_PATH);
  return (
    <div className="container-page flex max-w-3xl flex-col gap-12 py-14 sm:py-20">
      <header className="flex flex-col gap-3">
        <h1 className="text-balance font-semibold text-4xl text-ink tracking-tight sm:text-5xl">
          Connect {SITE_NAME} to your AI assistant
        </h1>
        <p className="text-ink/90 text-lg leading-relaxed">
          {SITE_NAME} has a Model Context Protocol (MCP) server, so AI apps such
          as Claude can search the blog for you, and the blog&apos;s admin can
          write, edit and publish posts from a chat.
        </p>
      </header>

      <section aria-labelledby="does-heading" className="flex flex-col gap-4">
        <h2
          className="font-semibold text-2xl text-ink tracking-tight"
          id="does-heading"
        >
          What it does
        </h2>
        <p className="text-ink/90 leading-relaxed">
          Everything the blog&apos;s editor can do is available as a tool. An
          assistant can search the published posts and, for the admin, write a
          post as a draft, edit it block by block (headings, text, images and
          code), upload images, and publish, unpublish or delete posts. New
          posts stay drafts until they&apos;re published.
        </p>
        <p className="text-ink/90 leading-relaxed">
          In apps that support MCP Apps, posts and lists of posts show up as
          in-chat previews. Two ready-made prompts help with writing:{" "}
          <code className="font-mono text-sm">draft_post</code> plans and writes
          a new draft with you, and{" "}
          <code className="font-mono text-sm">review_post</code> suggests edits
          to a post and applies the ones you accept.
        </p>
      </section>

      <section aria-labelledby="url-heading" className="flex flex-col gap-4">
        <h2
          className="font-semibold text-2xl text-ink tracking-tight"
          id="url-heading"
        >
          Server URL
        </h2>
        <code
          className="break-all rounded-lg border border-line bg-surface px-3 py-2.5 font-mono text-ink text-sm"
          data-testid="mcp-server-url"
        >
          {serverUrl}
        </code>
        <p className="text-muted">
          A remote MCP server (Streamable HTTP). There&apos;s no API key: you
          sign in with your blog account through OAuth when your AI app asks.
        </p>
      </section>

      <section aria-labelledby="who-heading" className="flex flex-col gap-4">
        <h2
          className="font-semibold text-2xl text-ink tracking-tight"
          id="who-heading"
        >
          Who can do what
        </h2>
        <p className="text-ink/90 leading-relaxed">
          Anyone who signs in can use these tools:
        </p>
        <ul className="flex list-disc flex-col gap-2 pl-5 text-ink/90 leading-relaxed">
          {OPEN_TOOLS.map((tool) => (
            <li key={tool.name}>
              {tool.title} (
              <code className="font-mono text-sm">{tool.name}</code>)
            </li>
          ))}
        </ul>
        <p className="text-ink/90 leading-relaxed">
          Every other tool is for the blog&apos;s owner and works only for the
          admin account; anyone else gets a refusal.{" "}
          <code className="font-mono text-sm">delete_post</code> can&apos;t be
          undone, so it needs an explicit confirmation, and the connector tells
          the assistant to check with you first.
        </p>
      </section>

      <section aria-labelledby="claude-heading" className="flex flex-col gap-4">
        <h2
          className="font-semibold text-2xl text-ink tracking-tight"
          id="claude-heading"
        >
          Connect in Claude
        </h2>
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-ink/90 leading-relaxed">
          <li>
            In Claude on the web or in the desktop app, open{" "}
            <strong>Settings → Connectors</strong> and choose{" "}
            <strong>Add custom connector</strong>.
          </li>
          <li>Name it {SITE_NAME} and paste the server URL above.</li>
          <li>
            Choose <strong>Connect</strong>, sign in with your blog account and
            approve access.
          </li>
          <li>
            In a chat, turn {SITE_NAME} on from the <strong>+</strong> menu and
            ask, for example, “Find posts about Next.js caching”.
          </li>
        </ol>
        <p className="text-muted">
          Any MCP client that supports remote servers with OAuth sign-in, such
          as Google Antigravity or ChatGPT in developer mode, can connect with
          the same URL.
        </p>
      </section>

      <section aria-labelledby="tools-heading" className="flex flex-col gap-6">
        <h2
          className="font-semibold text-2xl text-ink tracking-tight"
          id="tools-heading"
        >
          Tools
        </h2>
        {TOOL_GROUPS.map((group) => (
          <section
            aria-labelledby={`tools-${group.id}`}
            className="flex flex-col gap-3"
            key={group.id}
          >
            <h3
              className="font-semibold text-ink text-lg"
              id={`tools-${group.id}`}
            >
              {group.name}
            </h3>
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
              {group.tools.map((tool) => (
                <li className="flex flex-col gap-1 px-4 py-3" key={tool.name}>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-medium text-ink">{tool.title}</span>
                    <code className="font-mono text-brand-700 text-sm">
                      {tool.name}
                    </code>
                    <span className="rounded-full bg-brand-50 px-2 py-0.5 font-medium text-brand-700 text-xs">
                      {tool.adminOnly ? "Admin only" : "Anyone signed in"}
                    </span>
                  </p>
                  <p className="text-muted text-sm">{tool.description}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>

      <section aria-labelledby="data-heading" className="flex flex-col gap-4">
        <h2
          className="font-semibold text-2xl text-ink tracking-tight"
          id="data-heading"
        >
          Your data
        </h2>
        <p className="text-ink/90 leading-relaxed">
          The connector signs you in with Clerk and uses only your user ID. It
          receives only the tool calls your AI app makes, not your chat itself.
          Read the{" "}
          <Link className={linkClass} href="/privacy">
            privacy policy
          </Link>{" "}
          for what&apos;s collected and how to have it deleted.
        </p>
      </section>

      <section
        aria-labelledby="support-heading"
        className="flex flex-col gap-4"
      >
        <h2
          className="font-semibold text-2xl text-ink tracking-tight"
          id="support-heading"
        >
          Support
        </h2>
        <p className="text-ink/90 leading-relaxed">
          Questions or trouble connecting? Email{" "}
          <a className={linkClass} href={`mailto:${SUPPORT_EMAIL}`}>
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
      </section>
    </div>
  );
}
