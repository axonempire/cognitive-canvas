import References, { Cite } from "@/components/References";

const Footer = () => (
  <footer className="relative z-10 border-t border-border/50 py-12 px-6">
    <div className="max-w-6xl mx-auto mb-12">
      <References />
    </div>
    <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-primary animate-pulse-glow" />
        <span className="font-display text-lg text-foreground">Spike Machines</span>
      </div>
      <p data-calm className="font-body text-xs text-muted-foreground tracking-wide">
        Still firing, about once every six seconds per neuron
        <Cite id="lennie-2003" />.
      </p>
    </div>
  </footer>
);

export default Footer;
