"use client";

import { useState } from "react";
import {
  Sidebar,
  SidebarProvider,
  SidebarContent,
  SidebarInset,
  SidebarHeader,
  SidebarFooter,
  SidebarSeparator,
  SidebarRail,
} from "@/components/ui/sidebar";
import Header from "@/components/layout/header";
import ControlPanel from "@/components/sidebar/control-panel";
import AiAssistant from "@/components/sidebar/ai-assistant";
import MapView from "@/components/map/map-view";
import type { OverlayState, UserPolygon } from "@/lib/types";
import { Waves } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const initialOverlays: OverlayState = {
  whales: true,
  turtles: true,
  dolphins: true,
  protectedZones: true,
  observationRoutes: false,
};

export default function SeaGuardianApp() {
  const [overlays, setOverlays] = useState<OverlayState>(initialOverlays);
  const [is3D, setIs3D] = useState(true);
  const [userPolygons, setUserPolygons] = useState<UserPolygon[]>([]);

  const toggle3D = () => setIs3D((prev) => !prev);

  const handlePolygonCreated = (polygon: UserPolygon) => {
    setUserPolygons(prev => [...prev, polygon]);
  };

  return (
    <SidebarProvider defaultOpen>
      <Sidebar collapsible="icon" className="border-r border-sidebar-border">
        <SidebarRail />
        <SidebarHeader className="p-0">
          <div className="flex h-14 items-center gap-2 p-4 lg:h-16">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="text-primary"
            >
              <Link href="/">
                <Waves size={24} />
              </Link>
            </Button>
            <h1 className="text-lg font-semibold text-primary">Sea Guardian</h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <ControlPanel overlays={overlays} setOverlays={setOverlays} />
        </SidebarContent>
        <SidebarSeparator />
        <SidebarFooter className="p-0">
          <AiAssistant onPolygonCreated={handlePolygonCreated} />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <Header is3D={is3D} onToggle3D={toggle3D} />
        <div className="flex-1 overflow-hidden">
          <MapView overlays={overlays} is3D={is3D} userPolygons={userPolygons} />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
