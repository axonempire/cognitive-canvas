import { ChevronDown } from "lucide-react";
import ExternalLink from "@/components/ExternalLink";
import { references, type ReferenceId } from "@/lib/references";

const anchorOf = (id: ReferenceId) => `ref-${id}`;

/** A bracketed number after a figure. It opens the list at the end of the page and jumps to the paper. */
export const Cite = ({ id }: { id: ReferenceId }) => {
  const index = references.findIndex((reference) => reference.id === id);
  const { authors, year } = references[index];

  // The jump only works if the list is already open when the browser follows the link.
  const openList = () => {
    const list = document.getElementById(anchorOf(id))?.closest("details");
    if (list) list.open = true;
  };

  return (
    <sup className="ml-0.5 font-body text-[10px] not-italic leading-none">
      {/* The ::after makes the small number easier to tap. */}
      <a
        href={`#${anchorOf(id)}`}
        onClick={openList}
        aria-label={`Reference ${index + 1}: ${authors}, ${year}`}
        title={`${authors}, ${year}`}
        className="relative px-0.5 text-primary/85 hover:text-primary hover:underline after:absolute after:-inset-x-1.5 after:-inset-y-2.5"
      >
        [{index + 1}]
      </a>
    </sup>
  );
};

const References = () => (
  <details className="group rounded-xl border border-border bg-card/60 backdrop-blur-sm font-body">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-sm text-foreground/80 transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
      <span>
        References <span className="text-muted-foreground">· the papers behind the brain figures</span>
      </span>
      <ChevronDown
        aria-hidden="true"
        className="h-4 w-4 shrink-0 text-primary transition-transform duration-200 group-open:rotate-180"
      />
    </summary>
    <ol className="space-y-1 border-t border-border/60 px-3 py-4 text-sm leading-relaxed text-foreground/75">
      {references.map(({ id, authors, year, title, journal, doi, figure }, i) => (
        <li
          key={id}
          id={anchorOf(id)}
          className="flex scroll-mt-24 gap-3 rounded-lg px-3 py-2 transition-colors target:bg-primary/10"
        >
          <span className="w-6 shrink-0 text-primary/85">[{i + 1}]</span>
          <div>
            <p>
              {authors} ({year}).{" "}
              <ExternalLink
                href={`https://doi.org/${encodeURI(doi)}`}
                showArrow={false}
                className="inline text-foreground underline decoration-primary/50 underline-offset-4 hover:decoration-primary"
              >
                {title}
              </ExternalLink>
              . <cite>{journal}</cite>.
            </p>
            <p className="text-xs text-muted-foreground">{figure}</p>
          </div>
        </li>
      ))}
    </ol>
  </details>
);

export default References;
