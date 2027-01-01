import { Github } from "lucide-react";
import ExternalLink from "@/components/ExternalLink";
import { CV_URL, GITHUB_URL, MEDIUM_URL, WASMER_URL } from "@/lib/links";

const SiteHeader = () => (
  <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-4 px-6 py-4">
    <p data-calm className="font-body text-xs sm:text-sm text-foreground/75">
      Deployed with <span role="img" aria-label="love">❤️</span> in{" "}
      <ExternalLink
        href={WASMER_URL}
        showArrow={false}
        className="text-foreground underline decoration-primary/60 underline-offset-4 hover:text-primary hover:decoration-primary transition-colors"
      >
        wasmer.io
      </ExternalLink>{" "}
      by FPS
    </p>
    <nav
      data-calm
      aria-label="Elsewhere"
      className="-mr-2.5 flex shrink-0 items-center font-body text-xs sm:text-sm text-foreground/75"
    >
      <ExternalLink href={CV_URL} showArrow={false} className="h-11 px-2 sm:px-3 hover:text-primary transition-colors">
        CV
      </ExternalLink>
      {/* No room for it on a phone, where "Meet the Mind Behind It" leads there too. */}
      <ExternalLink
        href={MEDIUM_URL}
        showArrow={false}
        className="max-sm:hidden h-11 px-3 hover:text-primary transition-colors"
      >
        Writing
      </ExternalLink>
      <ExternalLink
        href={GITHUB_URL}
        showArrow={false}
        className="h-11 w-11 justify-center rounded-full hover:text-primary transition-colors"
      >
        <Github aria-hidden="true" className="h-6 w-6" />
        <span className="sr-only">GitHub profile</span>
      </ExternalLink>
    </nav>
  </header>
);

export default SiteHeader;
