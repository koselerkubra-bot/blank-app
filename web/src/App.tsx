import { useState } from "react";
import { Layout } from "./components/Layout";
import { MarketDetail } from "./components/MarketDetail";
import type { Market, ViewId } from "./lib/types";
import { ByRegion } from "./views/ByRegion";
import { CapabilitiesView } from "./views/CapabilitiesView";
import { DataNotesView } from "./views/DataNotesView";
import { ExploreMarkets } from "./views/ExploreMarkets";
import { GeneralQuestionsView } from "./views/GeneralQuestionsView";
import { GlobalMetricsView } from "./views/GlobalMetricsView";
import { GlobalOverview } from "./views/GlobalOverview";
import { MoversView } from "./views/MoversView";
import { ProgrammesView } from "./views/ProgrammesView";
import { QuestionLevelView } from "./views/QuestionLevelView";

export default function App() {
  const [view, setView] = useState<ViewId>("global");
  const [selected, setSelected] = useState<Market | null>(null);
  const [regionFocus, setRegionFocus] = useState<string | null>(null);

  const goToRegion = (region: string) => {
    setRegionFocus(region);
    setView("region");
  };

  return (
    <Layout view={view} onView={setView}>
      {view === "global" && (
        <GlobalOverview onSelectMarket={setSelected} onGoToRegion={goToRegion} />
      )}
      {view === "region" && (
        <ByRegion
          onSelectMarket={setSelected}
          initialRegion={regionFocus}
          onInitialRegionConsumed={() => setRegionFocus(null)}
        />
      )}
      {view === "movers" && <MoversView onSelectMarket={setSelected} />}
      {view === "explore" && <ExploreMarkets onSelectMarket={setSelected} />}
      {view === "capabilities" && <CapabilitiesView onSelectMarket={setSelected} />}
      {view === "programmes" && <ProgrammesView onSelectMarket={setSelected} />}
      {view === "globalMetrics" && <GlobalMetricsView />}
      {view === "generalQuestions" && <GeneralQuestionsView />}
      {view === "questionLevel" && <QuestionLevelView />}
      {view === "dataNotes" && <DataNotesView />}
      {selected && <MarketDetail market={selected} onClose={() => setSelected(null)} />}
    </Layout>
  );
}