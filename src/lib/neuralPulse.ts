// Lets page elements make the neurons in NeuralCanvas fire, without the two knowing each other.
const PULSE_EVENT = "neural-pulse";

/** Event handler for hover or focus: the neurons around the element fire. */
export const pulseNeurons = ({ currentTarget }: { currentTarget: Element }) => {
  const source = currentTarget.getBoundingClientRect();
  window.dispatchEvent(new CustomEvent<DOMRect>(PULSE_EVENT, { detail: source }));
};

/** Calls `listener` with the viewport box each pulse comes from. Returns the unsubscribe function. */
export const onNeuronPulse = (listener: (source: DOMRect) => void) => {
  const handle = (event: Event) => listener((event as CustomEvent<DOMRect>).detail);
  window.addEventListener(PULSE_EVENT, handle);
  return () => window.removeEventListener(PULSE_EVENT, handle);
};
