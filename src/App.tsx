import { useMemo, useState } from "react";
import { Download, RotateCcw, ShieldAlert, Swords } from "lucide-react";
import { CHAMPIONS, CHAMPION_MAP, type Role } from "./data/champions";
import {
  analyzeComposition,
  createDefaultSeries,
  exportSeriesMarkdown,
  getFearlessLocks,
  getUsedInGame,
  type Side,
  type SlotKind,
} from "./lib/fearless";

const ROLES: ("ALL" | Role)[] = ["ALL", "TOP", "JGL", "MID", "ADC", "SUP"];
const PICK_LABELS: Role[] = ["TOP", "JGL", "MID", "ADC", "SUP"];

interface ActiveSlot {
  side: Side;
  kind: SlotKind;
  index: number;
}

export function App() {
  const [series, setSeries] = useState(createDefaultSeries);
  const [gameIdx, setGameIdx] = useState(0);
  const [roleFilter, setRoleFilter] = useState<"ALL" | Role>("ALL");
  const [search, setSearch] = useState("");
  const [activeSlot, setActiveSlot] = useState<ActiveSlot>({ side: "blue", kind: "pick", index: 0 });
  const [copied, setCopied] = useState(false);

  const activeGame = series.games[gameIdx];
  const fearlessLocks = useMemo(
    () => getFearlessLocks(series.games, activeGame.gameNumber),
    [series.games, activeGame.gameNumber]
  );
  const usedInGame = useMemo(() => getUsedInGame(activeGame), [activeGame]);
  const blueComp = useMemo(() => analyzeComposition(activeGame.bluePicks), [activeGame.bluePicks]);
  const redComp = useMemo(() => analyzeComposition(activeGame.redPicks), [activeGame.redPicks]);

  const filteredChamps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CHAMPIONS.filter((c) => {
      if (roleFilter !== "ALL" && !c.roles.includes(roleFilter)) return false;
      if (q && !c.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [roleFilter, search]);

  function updateSlot(side: Side, kind: SlotKind, index: number, champId: string | null) {
    setSeries((prev) => {
      const nextGames = prev.games.map((g, i) => {
        if (i !== gameIdx) return g;
        const copy = {
          ...g,
          blueBans: [...g.blueBans],
          redBans: [...g.redBans],
          bluePicks: [...g.bluePicks],
          redPicks: [...g.redPicks],
        };
        if (side === "blue" && kind === "ban") copy.blueBans[index] = champId;
        if (side === "red" && kind === "ban") copy.redBans[index] = champId;
        if (side === "blue" && kind === "pick") copy.bluePicks[index] = champId;
        if (side === "red" && kind === "pick") copy.redPicks[index] = champId;
        return copy;
      });
      return { ...prev, games: nextGames };
    });
  }

  function assignChampion(champId: string) {
    updateSlot(activeSlot.side, activeSlot.kind, activeSlot.index, champId);
    // Advance to next empty slot if available
    if (activeSlot.index < 4) {
      setActiveSlot({ ...activeSlot, index: activeSlot.index + 1 });
    }
  }

  function downloadFile(filename: string, content: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copyBrief() {
    await navigator.clipboard.writeText(exportSeriesMarkdown(series));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function renderSidePanel(side: Side) {
    const isBlue = side === "blue";
    const bans = isBlue ? activeGame.blueBans : activeGame.redBans;
    const picks = isBlue ? activeGame.bluePicks : activeGame.redPicks;
    const comp = isBlue ? blueComp : redComp;
    const teamLabel = isBlue ? `${activeGame.blueSideTeam} (Blue)` : `${activeGame.blueSideTeam === series.teamA.name ? series.teamB.name : series.teamA.name} (Red)`;

    return (
      <div className="panel">
        <div className={`side-header ${side}`}>
          <span>{teamLabel}</span>
          <span className="badge">G{activeGame.gameNumber}</span>
        </div>

        <div className="lbl">Bans (5)</div>
        <div className="ban-row">
          {bans.map((id, idx) => {
            const sel = activeSlot.side === side && activeSlot.kind === "ban" && activeSlot.index === idx;
            const champ = id ? CHAMPION_MAP.get(id) : null;
            return (
              <button
                key={idx}
                type="button"
                className={`slot-ban ${champ ? "filled" : ""} ${sel ? "selected" : ""}`}
                onClick={() => setActiveSlot({ side, kind: "ban", index: idx })}
                onContextMenu={(e) => {
                  e.preventDefault();
                  updateSlot(side, "ban", idx, null);
                }}
                title={champ ? `${champ.name} (Right-click to clear)` : `Ban ${idx + 1}`}
              >
                {champ ? champ.name : `B${idx + 1}`}
              </button>
            );
          })}
        </div>

        <div className="lbl">Picks (5)</div>
        <div className="pick-list">
          {picks.map((id, idx) => {
            const sel = activeSlot.side === side && activeSlot.kind === "pick" && activeSlot.index === idx;
            const champ = id ? CHAMPION_MAP.get(id) : null;
            return (
              <div
                key={idx}
                className={`slot-pick ${sel ? "selected" : ""}`}
                onClick={() => setActiveSlot({ side, kind: "pick", index: idx })}
              >
                <span className="role">{PICK_LABELS[idx]}</span>
                <span className="name">{champ ? champ.name : "Select champion..."}</span>
                {champ && (
                  <button
                    type="button"
                    className="clear-x"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateSlot(side, "pick", idx, null);
                    }}
                    aria-label="Clear pick"
                  >
                    x
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="comp-box">
          <div className="comp-stats">
            <span className="badge">AD {comp.adCount}</span>
            <span className="badge">AP {comp.apCount}</span>
            <span className="badge">Tank {comp.tankCount}</span>
            <span className="badge">Engage {comp.engageScore}/15</span>
            <span className="badge">Waveclear {comp.waveclearScore}/15</span>
          </div>
          {comp.warnings.map((w) => (
            <div className="warn" key={w}>
              <ShieldAlert size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
              {w}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="title-group">
          <h1>
            <Swords size={18} style={{ verticalAlign: "middle", marginRight: 8, color: "#38bdf8" }} />
            FearlessDraft Studio
          </h1>
          <p>{series.title} | Patch {series.patch} | {fearlessLocks.size} champions locked from prior games</p>
        </div>
        <div className="actions">
          <button type="button" className="btn" onClick={copyBrief}>
            {copied ? "Copied Markdown!" : "Copy Coach Brief"}
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={() => downloadFile("fearless-series.json", JSON.stringify(series, null, 2), "application/json")}
          >
            <Download size={14} /> Export JSON
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setSeries(createDefaultSeries());
              setGameIdx(0);
            }}
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </header>

      <div className="tabs">
        {series.games.map((g, idx) => (
          <button
            key={g.gameNumber}
            type="button"
            className={`btn ${idx === gameIdx ? "active" : ""}`}
            onClick={() => setGameIdx(idx)}
          >
            Game {g.gameNumber}
          </button>
        ))}
        <span className="badge">
          Active Target: {activeSlot.side.toUpperCase()} {activeSlot.kind.toUpperCase()} #{activeSlot.index + 1}
        </span>
      </div>

      <section className="grid-draft">
        {renderSidePanel("blue")}

        <div className="panel">
          <div className="pool-controls">
            <input
              className="search-input"
              placeholder="Search champion..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {ROLES.map((r) => (
              <button
                key={r}
                type="button"
                className={`btn ${roleFilter === r ? "active" : ""}`}
                onClick={() => setRoleFilter(r)}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="champ-grid">
            {filteredChamps.map((c) => {
              const lockedFrom = fearlessLocks.get(c.id);
              const usedNow = usedInGame.has(c.id);
              const disabled = Boolean(lockedFrom) || usedNow;
              return (
                <button
                  key={c.id}
                  type="button"
                  className="champ-card"
                  disabled={disabled}
                  onClick={() => assignChampion(c.id)}
                >
                  <div className="champ-name">{c.name}</div>
                  <div className="champ-meta">
                    <span>{c.roles.join("/")}</span>
                    <span>{c.damage}</span>
                  </div>
                  {lockedFrom && <div className="lock-tag">Fearless Lock (G{lockedFrom})</div>}
                  {!lockedFrom && usedNow && <div className="lock-tag">In Draft</div>}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: 12 }}>
            <label className="lbl">Game {activeGame.gameNumber} Coach Notes</label>
            <textarea
              className="notes-area"
              placeholder="Win conditions, level 1 invade plan, side-selection priorities..."
              value={activeGame.notes}
              onChange={(e) => {
                const val = e.target.value;
                setSeries((prev) => ({
                  ...prev,
                  games: prev.games.map((g, i) => (i === gameIdx ? { ...g, notes: val } : g)),
                }));
              }}
            />
          </div>
        </div>

        {renderSidePanel("red")}
      </section>

      <section className="scouting-grid">
        {(["teamA", "teamB"] as const).map((key) => {
          const team = series[key];
          return (
            <div className="panel" key={key}>
              <div className="side-header" style={{ color: key === "teamA" ? "#38bdf8" : "#f43f5e" }}>
                <span>Macro Scouting: {team.name} ({team.tag})</span>
                <span className="badge">Priority: {team.priorityPicks.join(", ")}</span>
              </div>
              <div className="field-row">
                <div>
                  <span className="lbl">Blue WR %</span>
                  <input
                    className="mini-input"
                    type="number"
                    value={team.blueWinRate}
                    onChange={(e) =>
                      setSeries((p) => ({ ...p, [key]: { ...p[key], blueWinRate: Number(e.target.value) } }))
                    }
                  />
                </div>
                <div>
                  <span className="lbl">Red WR %</span>
                  <input
                    className="mini-input"
                    type="number"
                    value={team.redWinRate}
                    onChange={(e) =>
                      setSeries((p) => ({ ...p, [key]: { ...p[key], redWinRate: Number(e.target.value) } }))
                    }
                  />
                </div>
                <div>
                  <span className="lbl">1st Dragon %</span>
                  <input
                    className="mini-input"
                    type="number"
                    value={team.firstDragonPct}
                    onChange={(e) =>
                      setSeries((p) => ({ ...p, [key]: { ...p[key], firstDragonPct: Number(e.target.value) } }))
                    }
                  />
                </div>
                <div>
                  <span className="lbl">Voidgrubs %</span>
                  <input
                    className="mini-input"
                    type="number"
                    value={team.voidgrubPriorityPct}
                    onChange={(e) =>
                      setSeries((p) => ({ ...p, [key]: { ...p[key], voidgrubPriorityPct: Number(e.target.value) } }))
                    }
                  />
                </div>
              </div>
              <label className="lbl">Early Pathing &amp; Objective Tendencies</label>
              <textarea
                className="notes-area"
                value={team.earlyPathingNote}
                onChange={(e) =>
                  setSeries((p) => ({ ...p, [key]: { ...p[key], earlyPathingNote: e.target.value } }))
                }
              />
            </div>
          );
        })}
      </section>
    </div>
  );
}

export default App;
