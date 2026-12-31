import { LazyMotion, domAnimation } from "framer-motion";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

// `m` elements animate with only the features loaded here, a much smaller download than `motion` elements.
// One page needs no router. Before adding a second one, the host must also learn to send index.html for its path.
const App = () => (
  <LazyMotion features={domAnimation}>
    {window.location.pathname === "/" ? <Index /> : <NotFound />}
  </LazyMotion>
);

export default App;
