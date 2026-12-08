import { TitleScreen } from "@/components/rpg/title-screen";
import { CharacterSheet } from "@/components/rpg/character-sheet";
import { Inventory } from "@/components/rpg/inventory";
import { QuestLog } from "@/components/rpg/quest-log";
import { Tavern } from "@/components/rpg/tavern";

export default function Home() {
  return (
    <>
      <TitleScreen />
      <CharacterSheet />
      <Inventory />
      <QuestLog />
      <Tavern />
    </>
  );
}
