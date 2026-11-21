import Link from "next/link";
import { ShieldCheck } from "lucide-react";

const columns = [
  {
    title: "Insurance",
    links: [
      { href: "/insurance/home-property/home-contents", label: "Home Contents" },
      { href: "/insurance/personal-liability/personal-liability", label: "Personal Liability" },
      { href: "/insurance/motor-mobility/car-insurance", label: "Car Insurance" },
      { href: "/insurance/travel/travel-cancellation", label: "Travel Cancellation" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/insurance-finder", label: "Insurance finder" },
      { href: "/dashboard", label: "Customer portal" },
      { href: "/admin", label: "Admin console" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/#faq", label: "FAQ" },
      { href: "/contact", label: "Privacy (demo)" },
      { href: "/contact", label: "Terms (demo)" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t bg-neutral-950 text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-brand text-brand-foreground">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold text-white">
                Die Mobiliar <span className="text-brand">Demo</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-neutral-400">
              A fully interactive demonstration of an insurance platform. Not an official service — no real insurance is sold.
            </p>
          </div>
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-white">{col.title}</h3>
              <ul className="mt-4 space-y-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-sm text-neutral-400 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 border-t border-neutral-800 pt-6 text-xs text-neutral-500">
          © 2026 Die Mobiliar Demo — Software demonstration only. Products, prices and documents are illustrative.
        </div>
      </div>
    </footer>
  );
}
