import { Fragment } from "react";
import { motion } from "framer-motion";
import { pulseNeurons } from "@/lib/neuralPulse";

// Each phrase stays whole when the line wraps on a phone.
const traits = ["Self-Preserving", "Continuously Evolving", "Human"];

const HeroSection = () => (
  <section className="relative z-10 min-h-screen flex items-center justify-center px-6 py-20">
    <div className="max-w-4xl mx-auto text-center">
      {/* Ambient glow behind title */}
      <div className="absolute inset-0 gradient-neural pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="relative"
      >
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          data-calm
          className="font-body text-xs sm:text-sm tracking-[0.2em] sm:tracking-[0.3em] uppercase text-primary/85 mb-6"
        >
          {traits.map((trait, i) => (
            <Fragment key={trait}>
              <span className="whitespace-nowrap">
                {trait}
                {i < traits.length - 1 && " ·"}
              </span>{" "}
            </Fragment>
          ))}
        </motion.p>

        <h1 className="font-display text-6xl sm:text-7xl md:text-8xl lg:text-9xl lg:[@media(max-height:720px)]:text-8xl text-foreground text-glow leading-[0.9] mb-6">
          Spike
          <br />
          <span className="text-primary italic">Machines</span>
        </h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 1 }}
          data-calm
          className="font-body text-base sm:text-lg text-foreground/80 max-w-2xl lg:[@media(max-height:720px)]:max-w-3xl mx-auto mt-8 space-y-3 leading-relaxed text-balance"
        >
          <p>
            As far as I know, I'm a connectome, the biological kind:{" "}
            <em className="text-foreground" onPointerEnter={pulseNeurons}>neurons fire</em>, dendrites
            reach, glia look after them, and somehow it all stays warm, breathes and remembers.
          </p>
          <p>
            For the last few years I've also been communicating in natural language with the
            brand-new artificial connectomes. This has made me better at what I do, and I want to
            think that I understand more about all kinds of topics because of these interactions.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="mt-10 lg:[@media(max-height:720px)]:mt-8 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a
            href="#substrate"
            className="font-body px-8 py-3.5 rounded-lg bg-primary text-primary-foreground font-medium tracking-wide hover:opacity-90 transition-opacity box-glow"
          >
            Enter the Connectome
          </a>
          <a
            href="#behind"
            className="font-body px-8 py-3.5 rounded-lg border border-border text-foreground/70 hover:text-foreground hover:border-glow transition-all"
          >
            Meet the Mind Behind It
          </a>
        </motion.div>
      </motion.div>

      {/* Scrolling hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="w-5 h-8 rounded-full border border-muted-foreground/30 flex items-start justify-center p-1.5"
        >
          <div className="w-1 h-2 rounded-full bg-primary/60" />
        </motion.div>
      </motion.div>
    </div>
  </section>
);

export default HeroSection;
