import { ActivityCalendar } from "../components/ActivityCalendar";
import { ChampionPool } from "../components/ChampionPool";
import { CoachPanel } from "../components/CoachPanel";
import { ChampionsMini } from "../components/ChampionsMini";
import { CollectionPanel } from "../components/CollectionPanel";
import { HourChart } from "../components/charts/HourChart";
import { KdaChart } from "../components/charts/KdaChart";
import { RankChart } from "../components/charts/RankChart";
import { MasteryCard } from "../components/MasteryCard";
import { MatchList } from "../components/MatchList";
import { PlaystylePanel } from "../components/PlaystylePanel";
import { ProfileHeader } from "../components/ProfileHeader";
import { RankCard } from "../components/RankCard";
import { RecentSummary } from "../components/RecentSummary";
import { Panel } from "../components/ui/Panel";
import { StateMessage } from "../components/ui/StateMessage";
import { useRecentMatches } from "../hooks/useMatches";
import { useTab } from "../hooks/useTab";

const TAB_IDS = ["resumen", "campeones", "rendimiento", "coleccion", "coach"] as const;
type TabId = (typeof TAB_IDS)[number];

export function ProfilePage() {
  const [tab, selectTab] = useTab<TabId>(TAB_IDS, "resumen");

  return (
    <>
      <ProfileHeader />

      <main
        id="contenido"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1080px] flex-1 px-4 py-4 outline-none"
      >
        <div key={tab} className="motion-safe:animate-panel-in">
          {tab === "resumen" && <SummaryTab onShowChampions={() => selectTab("campeones")} />}
          {tab === "campeones" && <ChampionPool />}
          {tab === "rendimiento" && (
            <div className="grid gap-gap lg:grid-cols-2">
              <RankChart />
              <KdaChart />
              <PlaystylePanel />
              <HourChart />
              <ActivityCalendar />
            </div>
          )}
          {tab === "coleccion" && <CollectionPanel />}
          {tab === "coach" && <CoachPanel />}
        </div>
      </main>
    </>
  );
}

function SummaryTab({ onShowChampions }: { onShowChampions: () => void }) {
  const { data, isPending, isError, error } = useRecentMatches();

  return (
    <div className="grid items-start gap-gap lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="contents lg:grid lg:gap-gap">
        <div className="order-1 lg:order-none">
          <RankCard />
        </div>
        <div className="order-3 lg:order-none">
          <MasteryCard />
        </div>
        <div className="order-3 lg:order-none">
          <ChampionsMini onShowAll={onShowChampions} />
        </div>
      </div>

      <div className="order-2 grid gap-gap">
        {isPending ? (
          <Panel title="Historial">
            <div className="min-h-[800px] lg:min-h-0">
              <StateMessage kind="loading" message="Cargando partidas…" />
            </div>
          </Panel>
        ) : isError ? (
          <Panel title="Historial">
            <StateMessage
              kind="error"
              message={`No se pudo cargar el historial: ${error.message}`}
            />
          </Panel>
        ) : data.items.length === 0 ? (
          <Panel title="Historial">
            <StateMessage
              kind="empty"
              message="Todavía no hay partidas guardadas. El worker las sincroniza cada 30 minutos."
            />
          </Panel>
        ) : (
          <>
            <RecentSummary matches={data.items.slice(0, 20)} />
            <MatchList matches={data.items} />
          </>
        )}
      </div>
    </div>
  );
}
