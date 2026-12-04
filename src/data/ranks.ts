export interface Rank {
  readonly title: string;
  readonly minXp: number;
}

export const RANKS: readonly Rank[] = [
  { title: "Apprentice Grave-Digger", minXp: 0 },
  { title: "Bone Accountant", minXp: 300 },
  { title: "Ledger Wraith", minXp: 800 },
  { title: "Soul Banker", minXp: 1600 },
  { title: "Lich CFO", minXp: 2800 },
  { title: "Archlich of Industry", minXp: 4500 },
];

export const PILLAR_XP_MAX = 1000;
