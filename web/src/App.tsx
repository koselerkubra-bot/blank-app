import { useState } from "react";
import { Layout } from "./components/Layout";
import { MarketDetail } from "./components/MarketDetail";
import type { Market, ViewId } from "./lib/types";
import { ByRegion } from "./views/ByRegion";
import { ExploreMarkets } from "./views/ExploreMarkets";
import { GlobalOverview } from "./views/GlobalOverview";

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
      {view === "explore" && <ExploreMarkets onSelectMarket={setSelected} />}
      {selected && <MarketDetail market={selected} onClose={() => setSelected(null)} />}
    </Layout>
  );
}