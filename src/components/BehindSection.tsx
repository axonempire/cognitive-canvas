import { motion } from "framer-motion";
import ExternalLink from "@/components/ExternalLink";
import { CV_URL, GITHUB_URL } from "@/lib/links";
import { pulseNeurons } from "@/lib/neuralPulse";

// The three verbs AboutSection ends on, each answered by real work.
// `cvEntryId` is an element id on the CV site, which opens that entry when it is in the URL hash.
const memories = [
  {
    verb: "Remember",
    title: "Knotica",
    year: "2026",
    description:
      "An agent turns sources into a wiki of linked pages, and repairs itself when its answers get worse.",
    cvEntryId: "proj-knotica-2026",
  },
  {
    verb: "Adapt",
    title: "Hierarchical transfer learning",
    year: "2019",
    description:
      "What a model learns about a broad category gives it a head start on the narrower ones. Published at ACL.",
    cvEntryId: "proj-hierarchical-transfer-learning-2018",
  },
  {
    verb: "Persist",
    title: "Omid",
    year: "2015",
    description:
      "High availability for the transaction manager in Yahoo's content platform, later an Apache project.",
    cvEntryId: "proj-omid-ha-2015",
  },
];

const BehindSection = () => (
  <section id="behind" className="relative z-10 py-32 px-6">
    <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-16 items-center">
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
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
          I'm Francisco Perez-Sorrosal, a research engineer. I build the harnesses,
          memory and evaluation that make AI agents dependable. Spike Machines is
          where I explore what brains can teach them.
        </p>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <ExternalLink
            href={CV_URL}
            className="font-body px-8 py-3.5 rounded-lg bg-primary text-primary-foreground font-medium tracking-wide hover:opacity-90 transition-opacity box-glow"
          >
            Read the full CV
          </ExternalLink>
          <ExternalLink
            href={GITHUB_URL}
            className="font-body py-2 text-foreground/75 hover:text-foreground transition-colors"
          >
            GitHub
          </ExternalLink>
        </div>
      </motion.div>

      <ul className="rounded-2xl border border-border bg-card/60 backdrop-blur-sm px-8 py-2 divide-y divide-border/60">
        {memories.map((memory, i) => (
          <motion.li
            key={memory.verb}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1, duration: 0.5 }}
            viewport={{ once: true }}
            onPointerEnter={pulseNeurons}
            onFocus={pulseNeurons}
          >
            <ExternalLink
              href={`${CV_URL}#${memory.cvEntryId}`}
              className="flex w-full items-start gap-4 py-6 text-primary/70 hover:text-primary transition-colors"
            >
              <span className="flex-1">
                <span className="block font-display text-2xl italic text-primary leading-none mb-3">
                  {memory.verb}
                </span>
                <span className="flex items-baseline justify-between gap-4 font-body text-foreground mb-1">
                  <span className="font-medium">{memory.title}</span>
                  <span className="text-xs text-muted-foreground">{memory.year}</span>
                </span>
                <span className="block font-body text-sm text-muted-foreground leading-relaxed">
                  {memory.description}
                </span>
              </span>
            </ExternalLink>
          </motion.li>
        ))}
      </ul>
    </div>
  </section>
);

export default BehindSection;
