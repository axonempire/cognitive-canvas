import * as m from "framer-motion/m";
import { Cite } from "@/components/References";
import { pulseNeurons } from "@/lib/neuralPulse";
import { reveal } from "@/lib/reveal";

// Every brain figure here cites its paper from src/lib/references.ts. The Hyper-RAG figures are imagined.
const comparisons = [
  {
    label: "Synaptic Links",
    brain: <>~150T synapses<Cite id="pakkenberg-2003" /></>,
    brainDetail: <>neocortex: ~21B neurons × ~7K<Cite id="pakkenberg-1997" /></>,
    system: "~15T weighted links",
    systemDetail: "10B vectors × 1,536-dim",
  },
  {
    label: "Signal Throughput",
    brain: <>~0.16 Hz average<Cite id="lennie-2003" /></>,
    brainDetail: <>fast-spiking cells peak at ~340 Hz<Cite id="wang-2016" /></>,
    system: "10⁴–10⁷ q/sec",
    systemDetail: "distributed ANN shards",
  },
  {
    label: "Plasticity",
    brain: <>3–5% spine turnover<Cite id="zuo-2005" /></>,
    brainDetail: "per 2 weeks, adult mouse cortex",
    system: "<50 ms hot-swap",
    systemDetail: "no retraining needed",
  },
  {
    label: "Support Ratio",
    brain: <>~1:1 glia:neuron<Cite id="azevedo-2009" /></>,
    brainDetail: "~85B non-neuronal : ~86B neurons",
    system: "~1:8 GPU:shard",
    systemDetail: "I/O-bound topology",
  },
];

const AboutSection = () => (
  <section className="relative z-10 py-32 px-6">
    <div className="max-w-5xl mx-auto">
      <div className="grid md:grid-cols-2 gap-16 items-center">
        <m.div {...reveal("x", -30, { duration: 0.8 })}>
          <p className="font-body text-xs tracking-[0.3em] uppercase text-primary/85 mb-4">
            Philosophy
          </p>
          <h2 className="font-display text-4xl md:text-5xl text-foreground text-glow-sm leading-tight mb-6">
            Thought
            <br />
            <span className="italic text-primary">Runs Warm</span>
          </h2>
          <p data-calm className="font-body text-foreground/75 leading-relaxed mb-4">
            Most AI is presented cold: a sterile matrix of weights and biases. But every thought
            you've ever had happened in living tissue, at body temperature, in an organ that burns
            about a fifth of your energy at rest.
            <Cite id="raichle-2002" />
          </p>
          <p data-calm className="font-body text-foreground/75 leading-relaxed">
            Spike Machines starts from that warmth. Here, every spike has a cost
            <Cite id="lennie-2003" />, and every connection owes its strength to what has passed
            through it. Between one spike and the next, and because of them, the system (me) has
            to{" "}
            <em className="text-foreground" onPointerEnter={pulseNeurons}>remember</em>,{" "}
            <em className="text-foreground" onPointerEnter={pulseNeurons}>adapt</em>, and{" "}
            <em className="text-foreground" onPointerEnter={pulseNeurons}>persist</em>.
          </p>
        </m.div>

        <m.div
          {...reveal("x", 30, { duration: 0.8, delay: 0.2 })}
          className="relative"
        >
          <div className="rounded-2xl border border-border bg-card/40 backdrop-blur-sm p-8 box-glow">
            <div className="space-y-6">
              {comparisons.map((stat, i) => (
                <m.div
                  key={stat.label}
                  {...reveal("y", 10, { delay: 0.4 + i * 0.1, duration: 0.5 })}
                  className="border-b border-border/50 pb-4 last:border-0 last:pb-0"
                >
                  <p className="font-body text-xs tracking-widest uppercase text-primary/70 mb-2">
                    {stat.label}
                  </p>
                  <div className="grid grid-cols-[6fr_5fr] gap-3">
                    <div>
                      <p className="font-body text-[11px] uppercase tracking-wider text-foreground/60 mb-0.5">Brain</p>
                      <p className="font-display text-base text-foreground leading-tight">{stat.brain}</p>
                      <p className="font-body text-xs text-foreground/70 mt-0.5">{stat.brainDetail}</p>
                    </div>
                    <div>
                      <p className="font-body text-[11px] uppercase tracking-wider text-primary/70 mb-0.5">Hyper-RAG</p>
                      <p className="font-display text-base text-primary/90 leading-tight">{stat.system}</p>
                      <p className="font-body text-xs text-foreground/70 mt-0.5">{stat.systemDetail}</p>
                    </div>
                  </div>
                </m.div>
              ))}
            </div>
            <p className="mt-6 border-t border-border/50 pt-4 font-body text-xs text-muted-foreground">
              A thought experiment: the Hyper-RAG figures are imagined. The brain figures are real,
              and each number in brackets leads to its paper.
            </p>
          </div>
        </m.div>
      </div>
    </div>
  </section>
);

export default AboutSection;
