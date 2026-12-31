/**
 * HBCHS Naval Colony water schedule — THE single source of truth.
 *
 * To record a new turn, edit ONLY this file:
 * 1. `lastUpdated` — the date of the newest turn.
 * 2. `latestTurn` / `nextTurn` — what just finished and what is next.
 * 3. `sequence` — mark each step "done", "next" or "pending".
 * 4. The section's `lastWater` date (and `time` when a time is known)
 *    inside `sectors`, plus its `status` colour:
 *    "fresh" = water in last 2 days, "ok" = within about 2 weeks,
 *    "wait" = waiting about a month, "old" = waiting longest.
 *
 * The /hbchs-water page renders everything from here.
 */

export type SectionStatus = "fresh" | "ok" | "wait" | "old";

export interface WaterSection {
  name: string;
  turn: number;
  lastWater: string;
  time?: string;
  status: SectionStatus;
}

export interface WaterSector {
  sector: number;
  sections: WaterSection[];
}

export const hbchsWater = {
  lastUpdated: "28 Dec 2026",

  latestTurn: {
    heading: "Section D1 done",
    lines: [
      { label: "Sector 3 D1", when: "28 Dec, 9:00 AM" },
      { label: "Sector 1 D1", when: "28 Dec, 9:30 AM" },
    ],
    badge: "Turn 7 of 8 complete",
  },

  nextTurn: {
    heading: "Sector 1 + 3 · D2",
    lines: [
      { label: "Section D2", when: "is next" },
      { label: "Last turn", when: "of this round" },
    ],
    badge: "Turn 8 of 8",
  },

  sequenceNote: "26 Dec: B1 and B2 done. 27 Dec: C1 and C2 done. 28 Dec: D1 done. Next is D2.",
  sequenceLabel: "Turn sequence — Sector 1 + 3",
  sequence: [
    { name: "A1", turn: 1, state: "done" },
    { name: "A2", turn: 2, state: "done" },
    { name: "B1", turn: 3, state: "done" },
    { name: "B2", turn: 4, state: "done" },
    { name: "C1", turn: 5, state: "done" },
    { name: "C2", turn: 6, state: "done" },
    { name: "D1", turn: 7, state: "done" },
    { name: "D2", turn: 8, state: "next" },
  ] as { name: string; turn: number; state: "done" | "next" | "pending" }[],

  sectors: [
    {
      sector: 1,
      sections: [
        { name: "A1", turn: 1, lastWater: "14 Dec 2026", status: "ok" },
        { name: "A2", turn: 2, lastWater: "15 Dec 2026", status: "ok" },
        { name: "B1", turn: 3, lastWater: "26 Dec 2026", status: "fresh" },
        { name: "B2", turn: 4, lastWater: "26 Dec 2026", status: "fresh" },
        { name: "C1", turn: 5, lastWater: "27 Dec 2026", status: "fresh" },
        { name: "C2", turn: 6, lastWater: "27 Dec 2026", time: "4:00 PM", status: "fresh" },
        { name: "D1", turn: 7, lastWater: "28 Dec 2026", time: "9:30 AM", status: "fresh" },
        { name: "D2", turn: 8, lastWater: "29 Nov 2026", status: "wait" },
      ],
    },
    {
      sector: 2,
      sections: [
        { name: "A1", turn: 1, lastWater: "30 Nov 2026", status: "wait" },
        { name: "A2", turn: 2, lastWater: "12 Oct 2026", status: "old" },
        { name: "B1", turn: 3, lastWater: "01 Dec 2026", status: "wait" },
        { name: "B2", turn: 4, lastWater: "02 Dec 2026", status: "wait" },
        { name: "C1", turn: 5, lastWater: "15 Dec 2026", status: "ok" },
        { name: "C2", turn: 6, lastWater: "13 Dec 2026", status: "ok" },
        { name: "D1", turn: 7, lastWater: "13 Dec 2026", status: "ok" },
        { name: "D2", turn: 8, lastWater: "14 Dec 2026", status: "ok" },
      ],
    },
    {
      sector: 3,
      sections: [
        { name: "A1", turn: 1, lastWater: "14 Dec 2026", status: "ok" },
        { name: "A2", turn: 2, lastWater: "15 Dec 2026", status: "ok" },
        { name: "B1", turn: 3, lastWater: "26 Dec 2026", status: "fresh" },
        { name: "B2", turn: 4, lastWater: "26 Dec 2026", status: "fresh" },
        { name: "C1", turn: 5, lastWater: "27 Dec 2026", status: "fresh" },
        { name: "C2", turn: 6, lastWater: "27 Dec 2026", time: "7:00 PM", status: "fresh" },
        { name: "D1", turn: 7, lastWater: "28 Dec 2026", time: "9:00 AM", status: "fresh" },
        { name: "D2", turn: 8, lastWater: "24 Sep 2026", status: "old" },
      ],
    },
    {
      sector: 4,
      sections: [
        { name: "A1", turn: 1, lastWater: "30 Nov 2026", status: "wait" },
        { name: "A2", turn: 2, lastWater: "30 Nov 2026", status: "wait" },
        { name: "B1", turn: 3, lastWater: "01 Dec 2026", status: "wait" },
        { name: "B2", turn: 4, lastWater: "02 Dec 2026", status: "wait" },
        { name: "C1", turn: 5, lastWater: "12 Dec 2026", status: "ok" },
        { name: "C2", turn: 6, lastWater: "13 Dec 2026", status: "ok" },
        { name: "D1", turn: 7, lastWater: "13 Dec 2026", status: "ok" },
        { name: "D2", turn: 8, lastWater: "14 Dec 2026", status: "ok" },
      ],
    },
  ] as WaterSector[],
};
