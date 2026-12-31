import { Github } from "lucide-react";
import ExternalLink from "@/components/ExternalLink";
import { GITHUB_URL, WASMER_URL } from "@/lib/links";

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
    <ExternalLink
      href={GITHUB_URL}
      showArrow={false}
      className="-mr-2.5 h-11 w-11 shrink-0 justify-center rounded-full text-foreground/75 hover:text-primary transition-colors"
    >
      <Github aria-hidden="true" className="h-6 w-6" />
      <span className="sr-only">GitHub profile</span>
    </ExternalLink>
  </header>
);

export default SiteHeader;
