import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import Index from "./pages/Index";

// `m` elements animate with only the features loaded here, a much smaller download than `motion` elements.
// For people who prefer reduced motion they still fade, but nothing slides or bounces.
const App = () => (
  <LazyMotion features={domAnimation}>
    <MotionConfig reducedMotion="user">
      <Index />
    </MotionConfig>
  </LazyMotion>
);

export default App;
