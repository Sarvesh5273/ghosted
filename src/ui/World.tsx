import { createContext, useContext, useEffect } from "react";

export type Dim = "home" | "story" | "morning" | "play" | "debrief" | "end" | "scan";
export type PlaceName = "room" | "coaching" | "campus" | "canteen" | "hackathon" | "narita" | "tokyo" | "office";
export interface WorldState { day: number; danger: boolean; dim: Dim; place: PlaceName }
export const WorldCtx = createContext<(p: Partial<WorldState>) => void>(() => {});

/** Screens call this to set what the shared 3D room shows behind them. */
export function useWorld(p: Partial<WorldState>) {
  const set = useContext(WorldCtx);
  useEffect(() => { set(p); }, [p.day, p.danger, p.dim, p.place]); // eslint-disable-line react-hooks/exhaustive-deps
}
