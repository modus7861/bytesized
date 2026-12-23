import { createRoot } from "react-dom/client";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import "@fontsource/atkinson-hyperlegible/latin-400.css";
import "@fontsource/atkinson-hyperlegible/latin-700.css";
import "@fontsource/bricolage-grotesque/latin-800.css";
import "./index.css";
createRoot(document.getElementById("root")!).render(<ErrorBoundary><App /></ErrorBoundary>);
