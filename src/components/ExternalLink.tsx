import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExternalLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  /** Turn off inside a sentence or around an icon. */
  showArrow?: boolean;
}

/** A link that leaves the site: opens a new tab, and says so to everyone. */
const ExternalLink = ({ href, children, className, showArrow = true }: ExternalLinkProps) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={cn("group/link inline-flex items-center gap-1.5", className)}
  >
    {children}
    {showArrow && (
      <ArrowUpRight
        aria-hidden="true"
        className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
      />
    )}
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
);

export default ExternalLink;
