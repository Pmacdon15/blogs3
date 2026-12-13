import Link from "next/link";
import { Logo } from "@/components/blog/logo";

/** The public footer: site links, and a quiet link to the editor. */
export function SiteFooter() {
  return (
    <footer className="mt-24 border-line border-t bg-surface">
      <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <Logo />
          <p className="text-muted text-sm">Notes, guides and ideas.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-muted text-sm">
            <li>
              <Link className="hover:text-brand-700" href="/">
                All posts
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-700" href="/about">
                About
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-700" href="/mcp">
                AI connector
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-700" href="/privacy">
                Privacy
              </Link>
            </li>
            <li>
              {/*
               * A plain anchor, not <Link>: signed out, /admin redirects to
               * Clerk's sign-in on another origin. A router prefetch or soft
               * navigation can't follow that redirect, the fetch fails, and
               * Next's offline detection flashes the offline banner.
               */}
              <a className="hover:text-brand-700" href="/admin">
                Admin
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
