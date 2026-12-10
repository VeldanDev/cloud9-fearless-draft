export type Role = "TOP" | "JGL" | "MID" | "ADC" | "SUP";
export type DamageType = "AD" | "AP" | "MIXED" | "TANK";

export interface Champion {
  id: string;
  name: string;
  roles: Role[];
  damage: DamageType;
  engage: number; // 0-3
  waveclear: number; // 0-3
  scaling: number; // 0-3
}

export const CHAMPIONS: Champion[] = [
  { id: "Aatrox", name: "Aatrox", roles: ["TOP"], damage: "AD", engage: 2, waveclear: 2, scaling: 2 },
  { id: "Ambessa", name: "Ambessa", roles: ["TOP", "JGL"], damage: "AD", engage: 3, waveclear: 2, scaling: 2 },
  { id: "Aurora", name: "Aurora", roles: ["TOP", "MID"], damage: "AP", engage: 2, waveclear: 3, scaling: 2 },
  { id: "Gnar", name: "Gnar", roles: ["TOP"], damage: "AD", engage: 3, waveclear: 2, scaling: 2 },
  { id: "Jax", name: "Jax", roles: ["TOP", "JGL"], damage: "MIXED", engage: 2, waveclear: 1, scaling: 3 },
  { id: "KSante", name: "K'Sante", roles: ["TOP"], damage: "TANK", engage: 3, waveclear: 2, scaling: 2 },
  { id: "Renekton", name: "Renekton", roles: ["TOP"], damage: "AD", engage: 2, waveclear: 2, scaling: 1 },
  { id: "Rumble", name: "Rumble", roles: ["TOP"], damage: "AP", engage: 2, waveclear: 3, scaling: 2 },
  { id: "Sion", name: "Sion", roles: ["TOP"], damage: "TANK", engage: 3, waveclear: 2, scaling: 2 },
  { id: "Jayce", name: "Jayce", roles: ["TOP", "MID"], damage: "AD", engage: 0, waveclear: 3, scaling: 2 },

  { id: "Maokai", name: "Maokai", roles: ["JGL", "SUP"], damage: "TANK", engage: 3, waveclear: 2, scaling: 2 },
  { id: "Nocturne", name: "Nocturne", roles: ["JGL"], damage: "AD", engage: 3, waveclear: 2, scaling: 2 },
  { id: "Sejuani", name: "Sejuani", roles: ["JGL"], damage: "TANK", engage: 3, waveclear: 2, scaling: 2 },
  { id: "Skarner", name: "Skarner", roles: ["JGL", "TOP"], damage: "TANK", engage: 3, waveclear: 2, scaling: 2 },
  { id: "Vi", name: "Vi", roles: ["JGL"], damage: "AD", engage: 3, waveclear: 1, scaling: 2 },
  { id: "Viego", name: "Viego", roles: ["JGL"], damage: "AD", engage: 1, waveclear: 2, scaling: 2 },
  { id: "XinZhao", name: "Xin Zhao", roles: ["JGL"], damage: "AD", engage: 2, waveclear: 1, scaling: 1 },
  { id: "Zyra", name: "Zyra", roles: ["JGL", "SUP"], damage: "AP", engage: 1, waveclear: 3, scaling: 2 },
  { id: "Lillia", name: "Lillia", roles: ["JGL"], damage: "AP", engage: 2, waveclear: 3, scaling: 3 },
  { id: "LeeSin", name: "Lee Sin", roles: ["JGL"], damage: "AD", engage: 2, waveclear: 1, scaling: 1 },

  { id: "Ahri", name: "Ahri", roles: ["MID"], damage: "AP", engage: 2, waveclear: 3, scaling: 2 },
  { id: "Azir", name: "Azir", roles: ["MID"], damage: "AP", engage: 3, waveclear: 3, scaling: 3 },
  { id: "Corki", name: "Corki", roles: ["MID", "ADC"], damage: "MIXED", engage: 0, waveclear: 3, scaling: 3 },
  { id: "Hwei", name: "Hwei", roles: ["MID"], damage: "AP", engage: 1, waveclear: 3, scaling: 3 },
  { id: "Orianna", name: "Orianna", roles: ["MID"], damage: "AP", engage: 2, waveclear: 3, scaling: 3 },
  { id: "Sylas", name: "Sylas", roles: ["MID", "TOP"], damage: "AP", engage: 2, waveclear: 2, scaling: 2 },
  { id: "Syndra", name: "Syndra", roles: ["MID"], damage: "AP", engage: 1, waveclear: 3, scaling: 3 },
  { id: "Taliyah", name: "Taliyah", roles: ["MID", "JGL"], damage: "AP", engage: 2, waveclear: 3, scaling: 2 },
  { id: "Tristana", name: "Tristana", roles: ["MID", "ADC"], damage: "AD", engage: 1, waveclear: 3, scaling: 3 },
  { id: "Yone", name: "Yone", roles: ["MID", "TOP"], damage: "MIXED", engage: 3, waveclear: 2, scaling: 3 },

  { id: "Ashe", name: "Ashe", roles: ["ADC", "SUP"], damage: "AD", engage: 3, waveclear: 2, scaling: 2 },
  { id: "Caitlyn", name: "Caitlyn", roles: ["ADC"], damage: "AD", engage: 0, waveclear: 3, scaling: 3 },
  { id: "Ezreal", name: "Ezreal", roles: ["ADC"], damage: "MIXED", engage: 0, waveclear: 2, scaling: 2 },
  { id: "Jhin", name: "Jhin", roles: ["ADC"], damage: "AD", engage: 2, waveclear: 2, scaling: 2 },
  { id: "Jinx", name: "Jinx", roles: ["ADC"], damage: "AD", engage: 0, waveclear: 3, scaling: 3 },
  { id: "Kaisa", name: "Kai'Sa", roles: ["ADC"], damage: "MIXED", engage: 1, waveclear: 2, scaling: 3 },
  { id: "Kalista", name: "Kalista", roles: ["ADC"], damage: "AD", engage: 2, waveclear: 1, scaling: 1 },
  { id: "Lucian", name: "Lucian", roles: ["ADC", "MID"], damage: "AD", engage: 0, waveclear: 2, scaling: 2 },
  { id: "Varus", name: "Varus", roles: ["ADC"], damage: "MIXED", engage: 2, waveclear: 3, scaling: 2 },
  { id: "Xayah", name: "Xayah", roles: ["ADC"], damage: "AD", engage: 1, waveclear: 3, scaling: 3 },

  { id: "Alistar", name: "Alistar", roles: ["SUP"], damage: "TANK", engage: 3, waveclear: 0, scaling: 2 },
  { id: "Braum", name: "Braum", roles: ["SUP"], damage: "TANK", engage: 2, waveclear: 0, scaling: 2 },
  { id: "Leona", name: "Leona", roles: ["SUP"], damage: "TANK", engage: 3, waveclear: 0, scaling: 2 },
  { id: "Lulu", name: "Lulu", roles: ["SUP"], damage: "AP", engage: 0, waveclear: 1, scaling: 3 },
  { id: "Nautilus", name: "Nautilus", roles: ["SUP"], damage: "TANK", engage: 3, waveclear: 0, scaling: 1 },
  { id: "Neeko", name: "Neeko", roles: ["SUP", "MID"], damage: "AP", engage: 3, waveclear: 2, scaling: 2 },
  { id: "Poppy", name: "Poppy", roles: ["SUP", "JGL", "TOP"], damage: "TANK", engage: 2, waveclear: 1, scaling: 2 },
  { id: "Rakan", name: "Rakan", roles: ["SUP"], damage: "TANK", engage: 3, waveclear: 0, scaling: 2 },
  { id: "Rell", name: "Rell", roles: ["SUP", "JGL"], damage: "TANK", engage: 3, waveclear: 0, scaling: 2 },
  { id: "Renata", name: "Renata Glasc", roles: ["SUP"], damage: "AP", engage: 2, waveclear: 0, scaling: 3 },
];

export const CHAMPION_MAP = new Map(CHAMPIONS.map((c) => [c.id, c]));
