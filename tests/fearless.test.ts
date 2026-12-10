import { describe, expect, it } from "vitest";
import {
  analyzeComposition,
  createDefaultSeries,
  exportSeriesMarkdown,
  getFearlessLocks,
  getUsedInGame,
} from "../src/lib/fearless";

describe("Fearless Draft Engine", () => {
  it("locks champions picked in earlier games across subsequent games", () => {
    const series = createDefaultSeries();
    series.games[0].bluePicks[0] = "Azir";
    series.games[0].redPicks[0] = "Vi";
    series.games[1].bluePicks[1] = "Kaisa";

    const locksG2 = getFearlessLocks(series.games, 2);
    expect(locksG2.get("Azir")).toBe(1);
    expect(locksG2.get("Vi")).toBe(1);
    expect(locksG2.has("Kaisa")).toBe(false);

    const locksG3 = getFearlessLocks(series.games, 3);
    expect(locksG3.get("Azir")).toBe(1);
    expect(locksG3.get("Kaisa")).toBe(2);
  });

  it("tracks champions already banned or picked in the current game", () => {
    const series = createDefaultSeries();
    series.games[0].blueBans[0] = "Skarner";
    series.games[0].redPicks[2] = "Rumble";
    const used = getUsedInGame(series.games[0]);
    expect(used.has("Skarner")).toBe(true);
    expect(used.has("Rumble")).toBe(true);
    expect(used.has("Ahri")).toBe(false);
  });

  it("flags all-AD and low-engage team compositions", () => {
    const analysis = analyzeComposition(["Jayce", "Viego", "Tristana", "Caitlyn", null]);
    expect(analysis.apCount).toBe(0);
    expect(analysis.warnings).toContain("Zero AP threat (vulnerable to armor stacking)");
    expect(analysis.warnings).toContain("Low primary engage (< 4/15)");
  });

  it("exports coaching brief as structured Markdown", () => {
    const series = createDefaultSeries();
    series.games[0].bluePicks[0] = "Azir";
    const md = exportSeriesMarkdown(series);
    expect(md).toContain("Cloud9 Fearless Scrim Prep");
    expect(md).toContain("Blue Picks: Azir");
  });
});
