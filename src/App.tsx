import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

// One page needs no router. Before adding a second one, the host must also learn to send index.html for its path.
const App = () => (window.location.pathname === "/" ? <Index /> : <NotFound />);

export default App;
