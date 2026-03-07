import { Outlet, useLocation } from "react-router-dom";
import { TopNav } from "./TopNav";

export function AppLayout() {
  const location = useLocation();
  const isMissionControl = location.pathname === "/";

  return (
    <div className="h-screen w-screen overflow-hidden bg-background flex flex-col">
      <TopNav />
      <div className={`flex-1 ${isMissionControl ? "relative" : "overflow-y-auto"}`}>
        <Outlet />
      </div>
    </div>
  );
}
