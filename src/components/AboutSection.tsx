import { motion } from "framer-motion";
import { pulseNeurons } from "@/lib/neuralPulse";

// Sources for the brain figures below. The Hyper-RAG figures are imagined.
// - Synapses: 0.15 quadrillion in the neocortex (Pakkenberg 2003, doi:10.1016/s0531-5565(02)00151-1);
//   19B neocortical neurons in women, 23B in men (Pakkenberg & Gundersen 1997, PMID 9215725).
// - Average rate: ~0.16 Hz, from the cortical energy budget in Lennie 2003
//   (doi:10.1016/s0960-9822(03)00135-0); 0.1-2 Hz allows for its uncertainty (aiimpacts.org/rate-of-neuron-firing).
// - Peak rate: 338 Hz mean maximum in human fast-spiking cells (Wang 2016, doi:10.3389/fncel.2016.00239).
// - Spines: 3-5% eliminated and formed over 2 weeks in adult mice (Zuo 2005, doi:10.1016/j.neuron.2005.04.001).
// - Cells: 86.1B neurons, 84.6B non-neuronal (Azevedo 2009, doi:10.1002/cne.21974).
const AboutSection = () => (
  <section className="relative z-10 py-32 px-6">
    <div className="max-w-5xl mx-auto">
      <div className="grid md:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <p className="font-body text-xs tracking-[0.3em] uppercase text-primary/85 mb-4">
            Philosophy
          </p>
          <h2 className="font-display text-4xl md:text-5xl text-foreground text-glow-sm leading-tight mb-6">
            Warmth Inside
            <br />
            <span className="italic text-primary">the Machine</span>
          </h2>
          <p data-calm className="font-body text-foreground/75 leading-relaxed mb-4">
            Most AI feels cold. They are presented as a sterile matrix of weights 
            and biases. Spike Machines feels different. Modeled after the intimate 
            warmth of our own neural tissue, it pulses with the same rhythms that 
            underpin the basic mechanism that enables our consciousness.
          </p>
          <p data-calm className="font-body text-foreground/75 leading-relaxed">
            Every spike is an action potential. Every connection is a synapse 
            strengthened by memories and experience. The system doesn't just 
            compute; it has to{" "}
            <em className="text-foreground" onPointerEnter={pulseNeurons}>remember</em>,{" "}
            <em className="text-foreground" onPointerEnter={pulseNeurons}>adapt</em>, and{" "}
            <em className="text-foreground" onPointerEnter={pulseNeurons}>persist</em>.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="relative"
        >
          <div className="rounded-2xl border border-border bg-card/40 backdrop-blur-sm p-8 box-glow">
            <div className="space-y-6">
              {[
                {
                  label: "Synaptic Links",
                  brain: "~150T synapses",
                  brainDetail: "neocortex: ~21B neurons × ~7K",
                  system: "~15T weighted links",
                  systemDetail: "10B vectors × 1,536-dim",
                },
                {
                  label: "Signal Throughput",
                  brain: "~0.1–2 Hz average",
                  brainDetail: "fast-spiking cells peak at ~340 Hz",
                  system: "10⁴–10⁷ q/sec",
                  systemDetail: "distributed ANN shards",
                },
                {
                  label: "Plasticity",
                  brain: "3–5% spine turnover",
                  brainDetail: "per 2 weeks, adult mouse cortex",
                  system: "<50 ms hot-swap",
                  systemDetail: "no retraining needed",
                },
                {
                  label: "Support Ratio",
                  brain: "~1:1 glia:neuron",
                  brainDetail: "~85B non-neuronal : ~86B neurons",
                  system: "~1:8 GPU:shard",
                  systemDetail: "I/O-bound topology",
                },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.1, duration: 0.5 }}
                  viewport={{ once: true }}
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
                </motion.div>
              ))}
            </div>
            <p className="mt-6 border-t border-border/50 pt-4 font-body text-xs text-muted-foreground">
              A thought experiment: the Hyper-RAG figures are imagined. Brain figures: Pakkenberg 2003,
              Lennie 2003, Wang 2016, Zuo 2005, Azevedo 2009.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);

export default AboutSection;
