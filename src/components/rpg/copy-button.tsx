"use client";

import { useState } from "react";
import { useGame } from "./game";

export function CopyButton({ value, label = "Copy address" }: { value: string; label?: string }) {
  const { unlock } = useGame();
  const [text, setText] = useState(label);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setText("Copied!");
      unlock("Raven dispatched");
    } catch {
      setText(value);
    }
    setTimeout(() => setText(label), 2200);
  }

  return (
    <button type="button" className="pbtn alt" onClick={copy}>
      {text}
    </button>
  );
}
