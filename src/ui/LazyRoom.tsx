import { Suspense, lazy } from "react";
const Room3D = lazy(() => import("./Room3D").then((m) => ({ default: m.Room3D })));
export function LazyRoom(props: { day?: number; danger?: boolean }) {
  return <Suspense fallback={null}><Room3D {...props} /></Suspense>;
}
