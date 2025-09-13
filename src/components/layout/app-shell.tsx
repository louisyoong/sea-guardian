// components/layout/app-shell.tsx
"use client";

import React from "react";
import Header from "@/components/layout/header";
import MapView from "@/components/map/map-view";
import type { OverlayState } from "@/lib/types";

type AppShellProps = {
  overlays: OverlayState;
};

export default function AppShell({ overlays }: AppShellProps) {
  const [is3D, setIs3D] = React.useState(false);

  const handleToggle3D = () => {
    setIs3D((v) => !v);
  };

  return (
    <div className="flex h-screen flex-col">
      <Header is3D={is3D} onToggle3D={handleToggle3D} />
      <div className="flex-1">
        <MapView overlays={overlays} is3D={is3D} />
      </div>
    </div>
  );
}
