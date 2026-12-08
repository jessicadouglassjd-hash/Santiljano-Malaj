import type { IconKind } from "@/components/rpg/pixel";
import data from "./inventory.json";

/**
 * The inventory lives in inventory.json so the standalone mockup can share it
 * (scripts/sync-mockup.py). Edit skills there.
 */

export type Item = {
  name: string;
  /** Main and shadow colour of the pixel icon. */
  color: string;
  shade: string;
  text: string;
};

export type ItemSection = { title: string; items: Item[] };

export type Bag = {
  title: string;
  icon: IconKind;
  type: string;
  badge: string;
  sections: ItemSection[];
};

type RawItem = { name: string; text: string; color?: string; shade?: string };

/** Items without their own colours take the next pair from the palette. */
export const inventory: Bag[] = data.bags.map((bag) => {
  let n = 0;
  return {
    ...bag,
    icon: bag.icon as IconKind,
    sections: bag.sections.map((s) => ({
      title: s.title,
      items: (s.items as RawItem[]).map((it) => {
        const [color, shade] = data.palette[n++ % data.palette.length];
        return { color, shade, ...it };
      }),
    })),
  };
});
