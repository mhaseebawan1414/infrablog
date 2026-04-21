"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { ThemeToggle } from "./ThemeToggle";

export function NavBar(): JSX.Element {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex h-14 max-w-shell items-center justify-between px-6">
        <Link
          href="/"
          className="font-semibold tracking-tight transition-opacity duration-150 ease-out-smooth hover:opacity-70"
        >
          InfraBlog
        </Link>

        {/* Desktop nav */}
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <Link
            href="/"
            className="hidden transition-colors duration-150 ease-out-smooth hover:text-foreground md:inline"
          >
            Home
          </Link>
          <Link
            href="/blog"
            className="hidden transition-colors duration-150 ease-out-smooth hover:text-foreground md:inline"
          >
            Blog
          </Link>
          <Link
            href="/write"
            className="hidden transition-colors duration-150 ease-out-smooth hover:text-foreground md:inline"
          >
            Write
          </Link>
          <Link
            href="/admin"
            className="hidden transition-colors duration-150 ease-out-smooth hover:text-foreground md:inline"
          >
            Admin
          </Link>
          <ThemeToggle />

          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="px-3 py-1.5 text-sm font-medium rounded-md border border-border hover:bg-accent transition-colors">Sign in</button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="px-3 py-1.5 text-sm font-medium rounded-md bg-foreground text-background hover:opacity-90 transition-opacity">Get started</button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            <a href="/admin" className="text-sm font-medium hover:text-foreground transition-colors">Dashboard</a>
            <UserButton />
          </Show>

          {/* Hamburger button — mobile only */}
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex flex-col items-center justify-center gap-[5px] p-1 md:hidden"
          >
            <span
              className={`block h-[2px] w-5 rounded bg-foreground transition-transform duration-200 ease-out ${
                menuOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />
            <span
              className={`block h-[2px] w-5 rounded bg-foreground transition-opacity duration-200 ease-out ${
                menuOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`block h-[2px] w-5 rounded bg-foreground transition-transform duration-200 ease-out ${
                menuOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </nav>

      {/* Mobile slide-down menu */}
      <div
        className={`overflow-hidden transition-all duration-200 ease-out md:hidden ${
          menuOpen ? "max-h-64 border-t border-border" : "max-h-0"
        }`}
      >
        <div className="flex flex-col gap-1 px-6 py-3 text-sm text-muted-foreground">
          <Link
            href="/"
            className="py-2 transition-colors duration-150 ease-out-smooth hover:text-foreground"
          >
            Home
          </Link>
          <Link
            href="/blog"
            className="py-2 transition-colors duration-150 ease-out-smooth hover:text-foreground"
          >
            Blog
          </Link>
          <Link
            href="/write"
            className="py-2 transition-colors duration-150 ease-out-smooth hover:text-foreground"
          >
            Write
          </Link>
          <Link
            href="/admin"
            className="py-2 transition-colors duration-150 ease-out-smooth hover:text-foreground"
          >
            Admin
          </Link>
        </div>
      </div>
    </header>
  );
}
