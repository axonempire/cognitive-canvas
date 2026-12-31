import { useEffect, useRef, useState } from "react";
import { onNeuronPulse } from "@/lib/neuralPulse";
import { createActivity } from "@/neural/activity";
import { growConnectome } from "@/neural/connectome";
import { createRenderer, MAX_CALM_AREAS } from "@/neural/renderer";

const RELAYOUT_DELAY_MS = 250;
const RELAYOUT_HEIGHT_CHANGE = 0.25;
const CLICK_RADIUS = 140;
const MAX_PIXEL_RATIO = 2;
/** After a pause, such as a hidden tab, the animation resumes instead of jumping ahead. */
const MAX_FRAME_SECONDS = 0.05;

/** Viewport boxes of the text on screen, where the tissue sinks out of focus so the words stay readable. */
const findCalmAreas = (elements: Iterable<Element>) =>
  Array.from(elements, element => element.getBoundingClientRect())
    .filter(({ top, bottom }) => bottom > 0 && top < window.innerHeight)
    .slice(0, MAX_CALM_AREAS);

/** The background is a decoration: whatever goes wrong with it, the page must still show. */
const tryCreateRenderer = (...args: Parameters<typeof createRenderer>) => {
  try {
    return createRenderer(...args);
  } catch (error) {
    console.error(error);
    return null;
  }
};

const NeuralCanvas = () => {
  const [layoutVersion, setLayoutVersion] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const relayout = () => setLayoutVersion(version => version + 1);

    const { clientWidth: layoutWidth, clientHeight: layoutHeight } = canvas;
    const connectome = growConnectome(layoutWidth, layoutHeight);
    const activity = createActivity(connectome);
    const renderer = tryCreateRenderer(canvas, connectome);
    if (!renderer) return;

    const calmElements = document.querySelectorAll("[data-calm]");
    const cursor = { x: -9999, y: -9999 };
    // With reduced motion the tissue holds still, and signals still light it up as they pass.
    const drifts = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seconds = 0;
    let frame = 0;
    let previousTime: number | undefined;
    const animate = (time: number) => {
      const elapsed = Math.min(MAX_FRAME_SECONDS, (time - (previousTime ?? time)) / 1000);
      previousTime = time;
      seconds += elapsed;
      activity.step(elapsed, cursor);
      renderer.draw({
        seconds,
        driftSeconds: drifts ? seconds : 0,
        state: activity.state,
        calmAreas: findCalmAreas(calmElements),
      });
      frame = requestAnimationFrame(animate);
    };

    // The network is grown for the size at setup, so a real size change needs a new one.
    // Mobile browsers also fire resize when the address bar hides while scrolling; that only
    // changes the height a little, and must not replace the network mid-scroll.
    let relayoutTimer: number | undefined;
    const relayoutIfOutgrown = () => {
      const heightChange = Math.abs(canvas.clientHeight - layoutHeight) / layoutHeight;
      if (canvas.clientWidth !== layoutWidth || heightChange > RELAYOUT_HEIGHT_CHANGE) relayout();
    };
    const fit = () =>
      renderer.resize(canvas.clientWidth, canvas.clientHeight, Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
    const onResize = () => {
      fit();
      window.clearTimeout(relayoutTimer);
      relayoutTimer = window.setTimeout(relayoutIfOutgrown, RELAYOUT_DELAY_MS);
    };
    const onMouseMove = (event: MouseEvent) => {
      cursor.x = event.clientX;
      cursor.y = event.clientY;
    };
    const onClick = (event: MouseEvent) => activity.fireAround({ x: event.clientX, y: event.clientY }, CLICK_RADIUS);
    const onContextLost = (event: Event) => {
      event.preventDefault(); // lets the browser restore it
      cancelAnimationFrame(frame);
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("click", onClick);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", relayout);
    const stopPulses = onNeuronPulse(activity.pulse);

    fit();
    frame = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("click", onClick);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", relayout);
      stopPulses();
      window.clearTimeout(relayoutTimer);
      cancelAnimationFrame(frame);
      renderer.dispose();
    };
  }, [layoutVersion]);

  return <canvas ref={canvasRef} aria-hidden="true" className="fixed inset-0 z-0 h-full w-full pointer-events-none" />;
};

export default NeuralCanvas;
