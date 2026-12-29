import { createRoot } from "react-dom/client";
import { useEffect } from "react";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-sans-condensed/latin-600.css";
import "@fontsource/ibm-plex-sans-condensed/latin-700.css";
import "./index.css";
import "./moves.css";
/** Lifts the launch screen once the first screen has been drawn under it. */
function Ready() { useEffect(() => { const b = document.getElementById("boot"); if (!b) return; b.className = "gone"; setTimeout(() => b.remove(), 300); }, []); return null; }
createRoot(document.getElementById("root")!).render(<><ErrorBoundary><App /></ErrorBoundary><Ready /></>);
