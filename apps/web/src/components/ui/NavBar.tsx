"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "./Button";
import { logout } from "@/lib/apiClient";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/categories", label: "Categories" },
  { href: "/funds", label: "Funds" },
  { href: "/monthly-close", label: "Monthly Close" },
  { href: "/investments", label: "Investments" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/at-risk", label: "At-Risk" },
  { href: "/budget", label: "Budget" },
];

export function NavBar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <nav className="border-b border-border bg-surface">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <span className="shrink-0 text-sm font-semibold text-text">Finance</span>
        <Button variant="secondary" onClick={handleLogout} className="shrink-0">
          Log out
        </Button>
      </div>
      <div className="flex gap-5 overflow-x-auto whitespace-nowrap px-4 pb-3 sm:px-6">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={
              "shrink-0 text-sm font-medium " +
              (pathname === link.href ? "text-text" : "text-text-muted hover:text-text")
            }
          >
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
