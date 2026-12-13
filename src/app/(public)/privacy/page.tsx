import type { Metadata } from "next";
import Link from "next/link";
import { AUTHOR, SUPPORT_EMAIL } from "@/lib/about";
import { SITE_NAME } from "@/lib/seo";

const description = `What ${SITE_NAME} and its AI connector collect, how it's used, and how to have your data deleted.`;

export const metadata: Metadata = {
  title: "Privacy Policy",
  description,
  alternates: { canonical: "/privacy" },
  openGraph: {
    type: "website",
    title: `${SITE_NAME} Privacy Policy`,
    description,
    url: "/privacy",
  },
  twitter: {
    card: "summary",
    title: `${SITE_NAME} Privacy Policy`,
    description,
  },
};

const linkClass =
  "font-medium text-brand-700 underline underline-offset-2 hover:text-brand-800";

/* Reads nothing from the request or the database: builds fully static (○). */
export default function PrivacyPage() {
  return (
    <div className="container-page flex max-w-3xl flex-col gap-12 py-14 sm:py-20">
      <header className="flex flex-col gap-3">
        <h1 className="text-balance font-semibold text-4xl text-ink tracking-tight sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="text-muted text-sm">Last updated: December 13, 2026</p>
        <p className="text-ink/90 text-lg leading-relaxed">
          {SITE_NAME} is {AUTHOR.name}&apos;s personal blog. This page explains
          what the site and its AI connector collect and what happens to it. We
          don&apos;t sell your data, and we don&apos;t use it to train AI
          models.
        </p>
      </header>

      <section
        aria-labelledby="collect-heading"
        className="flex flex-col gap-4"
      >
        <h2
          className="font-semibold text-2xl text-ink tracking-tight"
          id="collect-heading"
        >
          What we collect
        </h2>
        <ul className="flex list-disc flex-col gap-3 pl-5 text-ink/90 leading-relaxed">
          <li>
            <strong>Reading the blog.</strong> You can read every published post
            without an account. There are no ads and no analytics service. Like
            any website, our host receives your IP address and browser details
            with each request and keeps them in its request logs. To stop abuse,
            the site also counts searches and AI connector requests per IP
            address (or, once you&apos;re signed in to the connector, per
            account) in memory for a minute; those counts aren&apos;t saved.
          </li>
          <li>
            <strong>Signing in.</strong> If you sign in, for example to connect
            an AI assistant, your account is kept by Clerk, our sign-in
            provider: your email address and the details you sign in with. The
            blog has no user table of its own. It reads your Clerk user ID and,
            to check whether you&apos;re the blog&apos;s admin, your verified
            email address (which may be cached for a few minutes), and saves
            neither in its database. Clerk uses cookies to keep you signed in.
          </li>
          <li>
            <strong>The admin&apos;s content.</strong> The database stores the
            posts the blog&apos;s admin writes (title, address, excerpt, tags,
            cover image and body) with the admin&apos;s Clerk user ID as the
            author. Images the admin uploads are stored at public web addresses.
          </li>
          <li>
            <strong>On your device.</strong> If you dismiss the banner that
            offers to install the blog as an app, your browser remembers that in
            its local storage. It never leaves your device.
          </li>
        </ul>
      </section>

      <section aria-labelledby="use-heading" className="flex flex-col gap-4">
        <h2
          className="font-semibold text-2xl text-ink tracking-tight"
          id="use-heading"
        >
          How we use it
        </h2>
        <ul className="flex list-disc flex-col gap-3 pl-5 text-ink/90 leading-relaxed">
          <li>To show the blog, run its search and keep the site working.</li>
          <li>
            To sign you in and decide what you may do: only the blog&apos;s
            admin can create or change posts.
          </li>
          <li>
            To limit abuse and investigate errors, using the request logs.
          </li>
          <li>
            Nothing else: no advertising, no selling or sharing your data for
            marketing, and no training AI models with it.
          </li>
        </ul>
      </section>

      <section aria-labelledby="ai-heading" className="flex flex-col gap-4">
        <h2
          className="font-semibold text-2xl text-ink tracking-tight"
          id="ai-heading"
        >
          AI assistants and the MCP connector
        </h2>
        <p className="text-ink/90 leading-relaxed">
          The blog has an MCP connector that AI apps such as Claude can use, and
          the{" "}
          <Link className={linkClass} href="/mcp">
            connector guide
          </Link>{" "}
          explains how to set it up. After you sign in with Clerk and approve
          the app, it gets an access token for your account. The blog uses only
          your user ID from that token.
        </p>
        <ul className="flex list-disc flex-col gap-3 pl-5 text-ink/90 leading-relaxed">
          <li>
            Anyone signed in can have the AI app search the published posts and
            check whether they&apos;re the admin.
          </li>
          <li>
            Only the blog&apos;s admin can read drafts, create, edit, publish,
            unpublish or delete posts, or upload images through it.
          </li>
          <li>
            The blog receives only the requests the AI app makes, such as a
            search or a post to save. Your chat stays with the AI app and is
            covered by its own privacy policy.
          </li>
          <li>
            You can disconnect at any time by removing the connector in your AI
            app.
          </li>
        </ul>
      </section>

      <section
        aria-labelledby="providers-heading"
        className="flex flex-col gap-4"
      >
        <h2
          className="font-semibold text-2xl text-ink tracking-tight"
          id="providers-heading"
        >
          Service providers
        </h2>
        <p className="text-ink/90 leading-relaxed">
          These companies process data for the blog, under their own privacy
          policies:
        </p>
        <ul className="flex list-disc flex-col gap-3 pl-5 text-ink/90 leading-relaxed">
          <li>
            <strong>Clerk</strong>: sign-in and accounts, including AI connector
            sign-in.
          </li>
          <li>
            <strong>Neon</strong>: the Postgres database that stores the posts.
          </li>
          <li>
            <strong>Vercel</strong>: hosting and request logs, and Vercel Blob
            for uploaded images.
          </li>
        </ul>
      </section>

      <section
        aria-labelledby="retention-heading"
        className="flex flex-col gap-4"
      >
        <h2
          className="font-semibold text-2xl text-ink tracking-tight"
          id="retention-heading"
        >
          Retention and deletion
        </h2>
        <ul className="flex list-disc flex-col gap-3 pl-5 text-ink/90 leading-relaxed">
          <li>
            Your Clerk account stays until you ask us to delete it. To delete
            your account and the data tied to it, email{" "}
            <a className={linkClass} href={`mailto:${SUPPORT_EMAIL}`}>
              {SUPPORT_EMAIL}
            </a>
            .
          </li>
          <li>
            Posts stay until the admin deletes them. Uploaded images stay in
            storage until they&apos;re removed.
          </li>
          <li>
            Request logs are kept for the time Vercel&apos;s log retention
            allows, then deleted.
          </li>
        </ul>
      </section>

      <section
        aria-labelledby="contact-heading"
        className="flex flex-col gap-4"
      >
        <h2
          className="font-semibold text-2xl text-ink tracking-tight"
          id="contact-heading"
        >
          Contact
        </h2>
        <p className="text-ink/90 leading-relaxed">
          Questions about this policy or your data? Email{" "}
          <a className={linkClass} href={`mailto:${SUPPORT_EMAIL}`}>
            {SUPPORT_EMAIL}
          </a>
          . If this policy changes, the date at the top changes with it.
        </p>
      </section>
    </div>
  );
}
