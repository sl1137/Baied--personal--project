"use client";

import { Suspense } from "react";
import PracticeFlowInner from "./PracticeFlowInner";

export default function PracticeFlow() {
  return (
    <Suspense fallback={<div className="flex-1 flex items-center justify-center text-stone-400">Loading...</div>}>
      <PracticeFlowInner />
    </Suspense>
  );
}
