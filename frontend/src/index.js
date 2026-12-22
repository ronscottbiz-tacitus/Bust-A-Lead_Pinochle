import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Analytics } from "@vercel/analytics/react";
import "@/index.css";
import App from "@/App";
import { initAnalytics } from "@/analytics";
import { moveUrl, receiveSave } from "@/game/moveSave";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

const goTo = moveUrl(window.location.hostname);
const incomingSave = receiveSave(window.location.hash);
if (window.location.hash.startsWith("#save=")) {
  window.history.replaceState(null, "", window.location.pathname);
}

if (goTo) window.location.replace(goTo);
else renderApp();

function renderApp() {
  // Here, after the save is out of the address, so it never reaches analytics.
  initAnalytics();
  const root = ReactDOM.createRoot(document.getElementById("root"));
  root.render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <App incomingSave={incomingSave} />
      </QueryClientProvider>
      <Analytics />
    </React.StrictMode>,
  );
}
