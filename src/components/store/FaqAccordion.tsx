"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/format";

export interface AccordionItem {
  question: string;
  answer: string;
}

/**
 * Single-open animated accordion: opening one question smoothly collapses the previous
 * one using a grid-rows transition, so there is never a layout jump.
 */
export default function FaqAccordion({
  faqs,
  className,
  defaultOpen = 0,
  showNumbers = true,
}: {
  faqs: AccordionItem[];
  className?: string;
  defaultOpen?: number | null;
  showNumbers?: boolean;
}) {
  const baseId = useId().replace(/:/g, "");
  const [open, setOpen] = useState<number | null>(defaultOpen);

  return (
    <div
      className={cn(
        "divide-y divide-line overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_20px_50px_-40px_rgba(36,23,21,0.35)]",
        className,
      )}
    >
      {faqs.map((faq, index) => {
        const isOpen = open === index;
        const buttonId = `${baseId}-question-${index}`;
        const panelId = `${baseId}-answer-${index}`;
        return (
          <div key={`${faq.question}-${index}`} className={cn("transition-colors duration-300", isOpen && "bg-[#fdfaf6]")}>
            <button
              id={buttonId}
              type="button"
              onClick={() => setOpen(isOpen ? null : index)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="group flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-7 sm:py-6"
            >
              <span className="flex items-center gap-4">
                {showNumbers ? (
                  <span
                    className={cn(
                      "hidden text-[11px] font-bold tabular-nums transition-colors duration-300 sm:inline",
                      isOpen ? "text-brand" : "text-muted",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                ) : null}
                <span
                  className={cn(
                    "text-[15px] font-semibold tracking-[-0.01em] transition-colors duration-300 sm:text-base",
                    isOpen ? "text-brand" : "text-ink group-hover:text-brand",
                  )}
                >
                  {faq.question}
                </span>
              </span>
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isOpen
                    ? "rotate-45 bg-brand text-cream shadow-[0_10px_20px_-12px_rgba(111,31,43,0.9)]"
                    : "rotate-0 bg-paper text-ink group-hover:bg-cream",
                )}
              >
                <Plus className="h-4 w-4" strokeWidth={2.2} />
              </span>
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!isOpen}
              className={cn(
                "grid transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden">
                <div className="px-5 pb-6 sm:pl-[4.25rem] sm:pr-16 sm:pb-7">
                  <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">{faq.answer}</p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
