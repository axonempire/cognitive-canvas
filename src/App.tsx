import { LazyMotion, domAnimation } from "framer-motion";
import Index from "./pages/Index";

// `m` elements animate with only the features loaded here, a much smaller download than `motion` elements.
const App = () => (
  <LazyMotion features={domAnimation}>
    <Index />
  </LazyMotion>
);

export default App;
