"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/format";

export interface FooterLinkGroup {
  title: string;
  links: { label: string; href: string; external?: boolean }[];
}

/** Always-open columns on desktop; smooth accordions on phones. */
export default function FooterLinkGroups({ groups }: { groups: FooterLinkGroup[] }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      {groups.map((group) => {
        const isOpen = open === group.title;
        return (
          <nav
            key={group.title}
            aria-label={group.title}
            className="border-t border-white/[0.08] first:border-t-0 lg:border-t-0"
          >
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : group.title)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-3 py-4 text-left text-[15px] font-semibold text-cream transition-colors lg:mb-[18px] lg:cursor-default lg:py-0"
            >
              {group.title}
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-[#a48d84] transition-transform duration-300 lg:hidden",
                  isOpen && "rotate-180",
                )}
              />
            </button>
            <div
              className={cn(
                "grid transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:grid-rows-[1fr] lg:opacity-100",
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden">
                <ul className="space-y-3 pb-5 lg:pb-0">
                  {group.links.map((link) =>
                    link.external ? (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="group inline-flex items-center gap-1 text-[15px] text-[#bda9a0] transition-colors duration-200 hover:text-cream"
                        >
                          {link.label}
                          <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-70" />
                        </a>
                      </li>
                    ) : (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="group inline-flex items-center gap-1 text-[15px] text-[#bda9a0] transition-colors duration-200 hover:text-cream"
                        >
                          <span className="relative">
                            {link.label}
                            <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-cream/70 transition-all duration-300 group-hover:w-full" />
                          </span>
                        </Link>
                      </li>
                    ),
                  )}
                </ul>
              </div>
            </div>
          </nav>
        );
      })}
    </>
  );
}
