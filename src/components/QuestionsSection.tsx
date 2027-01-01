import type { ReactNode } from "react";
import * as m from "framer-motion/m";
import { Archive, Blocks, Eye, Infinity as Loop, MessageCircleQuestion, Network, type LucideIcon } from "lucide-react";
import ExternalLink from "@/components/ExternalLink";
import { Cite } from "@/components/References";
import { CV_URL, GITHUB_URL, MEDIUM_URL, READING_GROUP_URL, READING_NOTES_URL } from "@/lib/links";
import { reveal } from "@/lib/reveal";

interface Door {
  kind: "Article" | "Code" | "CV" | "Meetup" | "Notes" | "Paper";
  name: string;
  href: string;
}

interface Question {
  icon: LucideIcon;
  topic: string;
  question: string;
  text: ReactNode;
  doors: Door[];
}

// The first three answer the verbs AboutSection ends on: remember, adapt and persist.
const questions: Question[] = [
  {
    icon: Archive,
    topic: "Memory",
    question: "What is worth remembering?",
    text: (
      <>
        Borges imagined Funes, a man who forgot nothing and could hardly think. AI models have a
        similar problem: in my tests, a small one answered better from the little its memory picked
        out than from the whole conversation.
      </>
    ),
    doors: [
      { kind: "Article", name: "The Book of Sand", href: `${MEDIUM_URL}/the-book-of-sand-evaluating-my-memory-system-on-locomo-8b44a484cb2d` },
      { kind: "CV", name: "Sandbook", href: `${CV_URL}#proj-sandbook-2026` },
      { kind: "Code", name: "Knotica", href: `${GITHUB_URL}/knotica` },
    ],
  },
  {
    icon: Loop,
    topic: "Learning",
    question: "How do you know it really learned?",
    text: (
      <>
        A rat's brain goes back over the day's route while it sleeps
        <Cite id="wilson-1994" />. My agents go back over their mistakes too, and rewrite the code
        around the model. The hard part is telling progress from gaming the test.
      </>
    ),
    doors: [
      { kind: "Article", name: "Self-Improvement Without Gaming the Score", href: `${MEDIUM_URL}/self-improvement-without-gaming-the-score-two-domains-one-curve-15922fec7cfc` },
      { kind: "Code", name: "Introspection Self-Improver", href: `${GITHUB_URL}/introspection-self-improver` },
      { kind: "Paper", name: "Hierarchical Transfer Learning", href: "https://aclanthology.org/P19-1633/" }, // The ACL's own paper number. id-citation-discipline:ignore
    ],
  },
  {
    icon: Network,
    topic: "Agreement",
    question: "How do many parts act as one?",
    text: (
      <>
        Billions of neurons, none of them in charge, and you still see one world. My PhD and my
        first years at Yahoo went into the computer version: many machines that have to agree, even
        while some of them fail.
      </>
    ),
    doors: [
      { kind: "Paper", name: "Omid, Reloaded", href: "https://www.usenix.org/conference/fast17/technical-sessions/presentation/shacham" },
      { kind: "Paper", name: "WS-Replication", href: "https://doi.org/10.1145/1135777.1135831" },
      { kind: "CV", name: "Omid at Yahoo", href: `${CV_URL}#proj-omid-ha-2015` },
    ],
  },
  {
    icon: Eye,
    topic: "Meaning",
    question: "What does a single neuron know?",
    text: (
      <>
        In one patient, a single neuron fired for Halle Berry: her photos, a drawing of her, even
        her written name
        <Cite id="quiroga-2005" />. In an artificial network you can open up any neuron and look, so
        I did.
      </>
    ),
    doors: [
      { kind: "Code", name: "Feature Viz", href: `${GITHUB_URL}/feature-viz` },
      { kind: "Code", name: "my-microgpt", href: `${GITHUB_URL}/my-microgpt` },
    ],
  },
  {
    icon: Blocks,
    topic: "Action",
    question: "When can you let it act alone?",
    text: (
      <>
        <i>Praxis</i> is Greek for action, and an axon carries the signal that starts one. Praxion is
        my answer so far: agents that take a feature from a written spec to tested code, and check
        each other's work on the way.
      </>
    ),
    doors: [
      { kind: "Code", name: "Praxion", href: `${GITHUB_URL}/praxion` },
      { kind: "CV", name: "How it fits my work", href: `${CV_URL}#proj-praxion-2025` },
    ],
  },
  {
    icon: MessageCircleQuestion,
    topic: "Mind",
    question: "What is it like to be one?",
    text: (
      <>
        Nagel asked it about bats
        <Cite id="nagel-1974" />, and now people ask it about machines. I have no answer, but our
        reading group meets every month in San Francisco to talk about questions like this one. All
        are welcome.
      </>
    ),
    doors: [
      { kind: "Meetup", name: "SF Cognitive Science Reading Group", href: READING_GROUP_URL },
      { kind: "Notes", name: "On Seth, Clark and Tversky", href: READING_NOTES_URL },
    ],
  },
];

const QuestionCard = ({ question: { icon: Icon, topic, question, text, doors }, index }: { question: Question; index: number }) => (
  <m.article
    {...reveal("y", 30, { duration: 0.6, delay: (index % 3) * 0.1 })}
    className="flex flex-col rounded-xl border border-border bg-card/60 backdrop-blur-sm p-6 font-body"
  >
    <p className="mb-4 flex items-center gap-2.5 text-xs uppercase tracking-widest text-primary/85">
      <Icon aria-hidden="true" className="h-4 w-4" />
      {topic}
    </p>
    <h3 className="mb-3 font-display text-2xl leading-tight text-foreground text-balance">{question}</h3>
    <p className="mb-5 text-sm leading-relaxed text-foreground/75">{text}</p>
    <ul className="mt-auto divide-y divide-border/60 border-t border-border/60">
      {doors.map(({ kind, name, href }) => (
        <li key={href}>
          <ExternalLink
            href={href}
            className="flex w-full items-center gap-3 py-3 text-sm text-foreground hover:text-primary transition-colors"
          >
            <span className="flex-1 font-medium">{name}</span>
            <span className="text-xs text-muted-foreground">{kind}</span>
          </ExternalLink>
        </li>
      ))}
    </ul>
  </m.article>
);

const QuestionsSection = () => (
  <section id="questions" className="relative z-10 py-32 px-6">
    <div className="max-w-6xl mx-auto">
      <m.div {...reveal("y", 20, { duration: 0.6 })} className="text-center mb-16">
        <h2 className="font-display text-4xl md:text-5xl text-foreground text-glow-sm mb-4">
          Six Open <span className="italic text-primary">Questions</span>
        </h2>
        <p data-calm className="text-foreground/75 font-body max-w-2xl mx-auto text-lg text-balance">
          Brains and computers keep running into the same problems. These are the ones I can't leave
          alone, with what I've built, written or read about each.
        </p>
      </m.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {questions.map((question, i) => (
          <QuestionCard key={question.topic} question={question} index={i} />
        ))}
      </div>
    </div>
  </section>
);

export default QuestionsSection;
