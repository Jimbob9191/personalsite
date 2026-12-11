import pinned from "@/lib/marks-pinned.json";

/**
 * A hand-drawn mark pinned to one element of the home page.
 * `side` says which edge of the element `x` is measured from, so a mark on a
 * right-aligned date stays on the date when the column gets narrower.
 */
export type Pin = {
  anchor: string;
  side: "left" | "right";
  x: number;
  y: number;
  layer: "under" | "over";
  svg: string;
};

export const pins = pinned as Pin[];
