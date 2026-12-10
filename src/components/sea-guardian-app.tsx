"use client";

import { useCallback, useRef, useState } from "react";
import {
  Sidebar,
  SidebarProvider,
  SidebarContent,
  SidebarInset,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import Header from "@/components/layout/header";
import ControlPanel from "@/components/sidebar/control-panel";
import AiAssistant from "@/components/sidebar/ai-assistant";
import UserAreas from "@/components/sidebar/user-areas";
import { USER_POLYGON_COLORS } from "@/lib/polygon-utils";
import MapView from "@/components/map/map-view";
import type { OverlayState, UserPolygon } from "@/lib/types";
import { Sparkles, Waves } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";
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

  const [isChatOpen, setIsChatOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const toggleChat = () => setIsChatOpen((prev) => !prev);
  const closeChat = useCallback(() => setIsChatOpen(false), []);

  const colorIndex = useRef(0);

  // Give each area a stable id and color, so removing one doesn't recolor the rest.
  const handlePolygonCreated = (polygon: UserPolygon): UserPolygon => {
    const area: UserPolygon = {
      ...polygon,
      id: `area-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      color: USER_POLYGON_COLORS[colorIndex.current++ % USER_POLYGON_COLORS.length],
    };
    setUserPolygons((prev) => [...prev, area]);
    return area;
  };

  const removePolygon = (id: string) =>
    setUserPolygons((prev) => prev.filter((p) => p.id !== id));

  const clearPolygons = () => setUserPolygons([]);

  return (
    <SidebarProvider defaultOpen>
      <Sidebar collapsible="icon" className="border-r border-sidebar-border">
        <SidebarRail />
        <SidebarHeader className="p-0">
          <div className="flex h-12 items-center gap-2 px-2 lg:h-16">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="h-9 w-9 shrink-0 rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 text-white shadow-sm hover:from-sky-400 hover:to-blue-600 hover:text-white"
            >
              <Link href="/" aria-label="Sea Guardian home">
                <Waves size={20} />
              </Link>
            </Button>
            <div className="min-w-0 group-data-[collapsible=icon]:hidden">
              <h1 className="truncate text-base font-semibold leading-tight">
                Sea Guardian
              </h1>
              <p className="truncate text-[11px] leading-tight text-muted-foreground">
                Map layers
              </p>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <ControlPanel overlays={overlays} setOverlays={setOverlays} />
          <UserAreas
            areas={userPolygons}
            onRemove={removePolygon}
            onClear={clearPolygons}
          />
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <Header
          is3D={is3D}
          onSet3D={setIs3D}
          theme={theme}
          onToggleTheme={toggleTheme}
          isChatOpen={isChatOpen}
          onToggleChat={toggleChat}
        />
        <div className="relative flex-1 overflow-hidden">
          <MapView
            overlays={overlays}
            is3D={is3D}
            userPolygons={userPolygons}
            theme={theme}
          />

          <AiAssistant
            open={isChatOpen}
            onClose={closeChat}
            onPolygonCreated={handlePolygonCreated}
          />

          {/* Floating launcher, top-right so it stays clear of the map's own controls */}
          <Button
            onClick={toggleChat}
            aria-label="Open AI Assistant"
            className={cn(
              "absolute right-3 top-3 z-20 h-9 gap-2 rounded-full border border-white/20 bg-gradient-to-r from-sky-500 to-blue-700 pl-2.5 pr-4 text-xs font-semibold text-white shadow-lg transition-all duration-200 hover:from-sky-400 hover:to-blue-600 hover:shadow-xl",
              isChatOpen
                ? "pointer-events-none invisible -translate-y-1 opacity-0"
                : "translate-y-0 opacity-100"
            )}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
              <Sparkles className="h-3 w-3" />
            </span>
            Ask AI
          </Button>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
