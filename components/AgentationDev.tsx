"use client";

import dynamic from "next/dynamic";

// Loaded on demand so the toolbar's code never ships unless it is turned on.
const Agentation = dynamic(() => import("agentation").then((m) => m.Agentation), { ssr: false });

export default function AgentationDev() {
  return <Agentation />;
}
