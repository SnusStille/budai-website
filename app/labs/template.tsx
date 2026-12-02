"use client";

import { ReactNode } from "react";

/** A stable route wrapper: CSS owns the transition so reduced-motion never changes the hydrated tree. */
export default function LabsTemplate({ children }: { children: ReactNode }) {
  return <div className="labs-route-template">{children}</div>;
}
