import { useState } from "react";
import "@/App.css";
import BustALead from "@/BustALead";
import { MovePrompt } from "@/components/MovePrompt";
import { ErrorBoundary } from "@/components/ErrorBoundary";

function App({ incomingSave = null }) {
  const [incoming, setIncoming] = useState(incomingSave);
  return (
    <ErrorBoundary>
      <BustALead />
      {incoming && <MovePrompt incoming={incoming} onDone={() => setIncoming(null)} />}
    </ErrorBoundary>
  );
}

export default App;
