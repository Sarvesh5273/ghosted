import { Suspense, lazy } from "react";
import type { PlaceName } from "./World";
const Room3D = lazy(() => import("./Room3D").then((m) => ({ default: m.Room3D })));
const Place3D = lazy(() => import("./Place3D").then((m) => ({ default: m.Place3D })));
export function LazyRoom({ place = "room", ...props }: { day?: number; danger?: boolean; place?: PlaceName }) {
  if (place === "narita") return <div className="station" />;
  return <Suspense fallback={null}>{place === "room" ? <Room3D {...props} /> : <Place3D key={place} place={place} />}</Suspense>;
}
