import { CHAMPION_MAP, type Champion } from "../data/champions";

export type Side = "blue" | "red";
export type SlotKind = "ban" | "pick";

export interface GameDraft {
  gameNumber: number; // 1..5
  blueSideTeam: string;
  blueBans: (string | null)[]; // 5
  redBans: (string | null)[]; // 5
  bluePicks: (string | null)[]; // 5
  redPicks: (string | null)[]; // 5
  notes: string;
}

export interface ScoutingTeam {
  name: string;
  tag: string;
  blueWinRate: number;
  redWinRate: number;
  firstDragonPct: number;
  voidgrubPriorityPct: number;
  earlyPathingNote: string;
  priorityPicks: string[];
  banTargets: string[];
}

export interface SeriesState {
  id: string;
  title: string;
  patch: string;
  bestOf: 3 | 5;
  teamA: ScoutingTeam;
  teamB: ScoutingTeam;
  games: GameDraft[];
}

export interface CompAnalysis {
  adCount: number;
  apCount: number;
  tankCount: number;
  engageScore: number;
  waveclearScore: number;
  scalingScore: number;
  warnings: string[];
}

export function createEmptyGame(gameNumber: number, blueSideTeam: string): GameDraft {
  return {
    gameNumber,
    blueSideTeam,
    blueBans: [null, null, null, null, null],
    redBans: [null, null, null, null, null],
    bluePicks: [null, null, null, null, null],
    redPicks: [null, null, null, null, null],
    notes: "",
  };
}

export function createDefaultSeries(): SeriesState {
  return {
    id: "c9-scrim-01",
    title: "Cloud9 Fearless Scrim Prep (Bo5)",
    patch: "14.24",
    bestOf: 5,
    teamA: {
      name: "Cloud9",
      tag: "C9",
      blueWinRate: 64,
      redWinRate: 56,
      firstDragonPct: 61,
      voidgrubPriorityPct: 72,
      earlyPathingNote: "Jungle favors 3-camp into top-side Voidgrubs contest on 6:00 spawn.",
      priorityPicks: ["Azir", "Vi", "Kaisa"],
      banTargets: ["Skarner", "Aurora", "Kalista"],
    },
    teamB: {
      name: "Opponent Blue",
      tag: "OPP",
      blueWinRate: 52,
      redWinRate: 48,
      firstDragonPct: 54,
      voidgrubPriorityPct: 49,
      earlyPathingNote: "Bot-focused level 3 dive setup; weak mid-jungle 2v2 prior to level 6.",
      priorityPicks: ["Rumble", "Nocturne", "Ashe"],
      banTargets: ["Azir", "Rell", "KSante"],
    },
    games: [1, 2, 3, 4, 5].map((n) =>
      createEmptyGame(n, n % 2 === 1 ? "Cloud9" : "Opponent Blue")
    ),
  };
}

/**
 * Returns a map of championId -> first gameNumber where it was picked BEFORE targetGame.
 * In Full Fearless Draft, any champion picked by either team in Games 1..(targetGame-1)
 * is locked out for both teams in targetGame.
 */
export function getFearlessLocks(games: GameDraft[], targetGame: number): Map<string, number> {
  const locked = new Map<string, number>();
  for (const g of games) {
    if (g.gameNumber >= targetGame) continue;
    for (const champId of [...g.bluePicks, ...g.redPicks]) {
      if (champId && !locked.has(champId)) {
        locked.set(champId, g.gameNumber);
      }
    }
  }
  return locked;
}

/** Returns champions already used in the active game (bans or picks). */
export function getUsedInGame(game: GameDraft): Set<string> {
  const used = new Set<string>();
  for (const id of [...game.blueBans, ...game.redBans, ...game.bluePicks, ...game.redPicks]) {
    if (id) used.add(id);
  }
  return used;
}

export function analyzeComposition(pickIds: (string | null)[]): CompAnalysis {
  const champs = pickIds
    .map((id) => (id ? CHAMPION_MAP.get(id) : undefined))
    .filter((c): c is Champion => Boolean(c));

  let adCount = 0;
  let apCount = 0;
  let tankCount = 0;
  let engageScore = 0;
  let waveclearScore = 0;
  let scalingScore = 0;

  for (const c of champs) {
    if (c.damage === "AD") adCount += 1;
    else if (c.damage === "AP") apCount += 1;
    else if (c.damage === "TANK") tankCount += 1;
    else if (c.damage === "MIXED") {
      adCount += 0.5;
      apCount += 0.5;
    }
    engageScore += c.engage;
    waveclearScore += c.waveclear;
    scalingScore += c.scaling;
  }

  const warnings: string[] = [];
  if (champs.length >= 4) {
    if (apCount === 0) warnings.push("Zero AP threat (vulnerable to armor stacking)");
    if (adCount === 0) warnings.push("Zero AD threat (vulnerable to MR stacking)");
    if (engageScore < 4) warnings.push("Low primary engage (< 4/15)");
    if (waveclearScore < 5) warnings.push("Weak waveclear against siege");
  }

  return { adCount, apCount, tankCount, engageScore, waveclearScore, scalingScore, warnings };
}

export function exportSeriesMarkdown(series: SeriesState): string {
  const lines = [
    `# ${series.title} (Patch ${series.patch})`,
    "",
    `## Scouting Brief`,
    `- **${series.teamA.name} (${series.teamA.tag})**: Blue ${series.teamA.blueWinRate}% / Red ${series.teamA.redWinRate}% | Voidgrubs ${series.teamA.voidgrubPriorityPct}% | Pathing: ${series.teamA.earlyPathingNote}`,
    `- **${series.teamB.name} (${series.teamB.tag})**: Blue ${series.teamB.blueWinRate}% / Red ${series.teamB.redWinRate}% | Voidgrubs ${series.teamB.voidgrubPriorityPct}% | Pathing: ${series.teamB.earlyPathingNote}`,
    "",
  ];

  for (const g of series.games) {
    const bPicks = g.bluePicks.map((p) => p ?? "-").join(", ");
    const rPicks = g.redPicks.map((p) => p ?? "-").join(", ");
    const bBans = g.blueBans.map((p) => p ?? "-").join(", ");
    const rBans = g.redBans.map((p) => p ?? "-").join(", ");
    lines.push(`### Game ${g.gameNumber} (Blue: ${g.blueSideTeam})`);
    lines.push(`- Blue Bans: ${bBans}`);
    lines.push(`- Red Bans: ${rBans}`);
    lines.push(`- Blue Picks: ${bPicks}`);
    lines.push(`- Red Picks: ${rPicks}`);
    if (g.notes) lines.push(`- Coach Notes: ${g.notes}`);
    lines.push("");
  }
  return lines.join("\n");
}
