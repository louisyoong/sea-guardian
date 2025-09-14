"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Github, Menu, Orbit } from "lucide-react";
import type { MouseEventHandler } from "react";

type HeaderProps = {
  is3D: boolean;
  onToggle3D: MouseEventHandler<HTMLButtonElement>;
};

export default function Header({ is3D, onToggle3D }: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex h-10 w-full items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm lg:h-16 lg:px-6">
      <div className="flex items-center gap-2">
        {/* <SidebarTrigger className="group-data-[sidebar-hidden=false]/sidebar-wrapper:hidden">
          <Menu />
        </SidebarTrigger> */}
        <h1 className="text-sm font-semibold">
          Protected Species Observer Map
        </h1>
      </div>
      <div className="flex items-center gap-1">
        <Button
          variant={is3D ? "secondary" : "ghost"}
          size="icon"
          onClick={onToggle3D}
        >
          <Orbit />
          <span className="sr-only">Toggle 3D View</span>
        </Button>
      </div>
    </header>
  );
}
