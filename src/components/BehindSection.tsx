import * as m from "framer-motion/m";
import ExternalLink from "@/components/ExternalLink";
import { CV_URL, GITHUB_URL, MEDIUM_URL, READING_GROUP_URL, SCHOLAR_URL } from "@/lib/links";
import { pulseNeurons } from "@/lib/neuralPulse";
import { reveal } from "@/lib/reveal";

const doors = [
  {
    name: "Code",
    place: "GitHub",
    href: GITHUB_URL,
    description: "Agents, memory systems, many small experiments, and a Rust plugin for citing papers.",
  },
  {
    name: "Writing",
    place: "Medium",
    href: MEDIUM_URL,
    description: "Long posts on agents that improve themselves and what they should remember, with some Borges and Pink Floyd.",
  },
  {
    name: "Papers",
    place: "Google Scholar",
    href: SCHOLAR_URL,
    description: "Eleven of them, from replicated web services to language models.",
  },
  {
    name: "Reading",
    place: "Meetup",
    href: READING_GROUP_URL,
    description: "The SF Cognitive Science Reading Group: books and papers on the mind, discussed every month by enthusiastic amateurs.",
  },
];

const BehindSection = () => (
  <section id="behind" className="relative z-10 py-32 px-6">
    <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-16 items-center">
      <m.div {...reveal("x", -30, { duration: 0.8 })}>
        <p className="font-body text-xs tracking-[0.3em] uppercase text-primary/85 mb-4">
          Behind the Machine
        </p>
        <h2 className="font-display text-4xl md:text-5xl text-foreground text-glow-sm leading-tight mb-6">
          The Brain
          <br />
          <span className="italic text-primary">That Sculpted It</span>
        </h2>

        <figure data-calm className="border-l border-primary/40 pl-5 mb-6">
          <blockquote className="font-display text-xl italic text-foreground/90 leading-snug text-balance">
            “Any man could, if he were so inclined, be the sculptor of his own brain.”
          </blockquote>
          <figcaption className="font-body text-xs text-muted-foreground mt-2">
            Santiago Ramón y Cajal
          </figcaption>
        </figure>

        <p data-calm className="font-body text-foreground/75 leading-relaxed mb-8">
          I'm Francisco Perez-Sorrosal, a research engineer. I started out keeping databases and
          distributed systems consistent, moved on to machine learning, and now build the harnesses,
          memory and evaluation that make AI agents dependable. Brains, minds and philosophy are
          what I read about in between. This page is the hall: pick a door.
        </p>

        <ExternalLink
          href={CV_URL}
          className="font-body px-8 py-3.5 rounded-lg bg-primary text-primary-foreground font-medium tracking-wide hover:opacity-90 transition-opacity box-glow"
        >
          Read the full CV
        </ExternalLink>
      </m.div>

      <ul className="rounded-2xl border border-border bg-card/60 backdrop-blur-sm px-8 py-2 divide-y divide-border/60">
        {doors.map((door, i) => (
          <m.li
            key={door.name}
            {...reveal("y", 10, { delay: 0.2 + i * 0.1, duration: 0.5 })}
            onPointerEnter={pulseNeurons}
            onFocus={pulseNeurons}
          >
            <ExternalLink
              href={door.href}
              className="flex w-full items-start gap-4 py-5 text-primary/70 hover:text-primary transition-colors"
            >
              <span className="flex-1">
                <span className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <span className="font-display text-2xl italic text-primary leading-none">{door.name}</span>
                  <span className="font-body text-xs text-muted-foreground">{door.place}</span>
                </span>
                <span className="block font-body text-sm text-foreground/75 leading-relaxed">
                  {door.description}
                </span>
              </span>
            </ExternalLink>
          </m.li>
        ))}
      </ul>
    </div>
  </section>
);

export default BehindSection;
