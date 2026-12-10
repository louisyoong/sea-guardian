"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Box, Map as MapIcon, Moon, Sparkles, Sun } from "lucide-react";
import type { Theme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

type HeaderProps = {
  is3D: boolean;
  onSet3D: (value: boolean) => void;
  theme: Theme;
  onToggleTheme: () => void;
  isChatOpen: boolean;
  onToggleChat: () => void;
};

const ViewModeButton = ({
  active,
  onClick,
  icon: Icon,
  label,
  title,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ElementType;
  label: string;
  title: string;
}) => (
  <button
    type="button"
    role="radio"
    aria-checked={active}
    title={title}
    onClick={onClick}
    className={cn(
      "flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-all",
      active
        ? "bg-background text-foreground shadow-sm ring-1 ring-border"
        : "text-muted-foreground hover:text-foreground"
    )}
  >
    <Icon className="h-3.5 w-3.5" />
    {label}
  </button>
);

export default function Header({
  is3D,
  onSet3D,
  theme,
  onToggleTheme,
  isChatOpen,
  onToggleChat,
}: HeaderProps) {
  const isDark = theme === "dark";

  return (
    <TooltipProvider delayDuration={300}>
      <header className="sticky top-0 z-10 flex h-12 w-full items-center justify-between gap-2 border-b bg-background/80 px-3 backdrop-blur-md lg:h-16 lg:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <SidebarTrigger className="text-muted-foreground" />
          <h1 className="truncate text-sm font-semibold">
            Protected Species Observer Map
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {/* 2D / 3D segmented control */}
          <div
            role="radiogroup"
            aria-label="Map view"
            className="flex items-center gap-0.5 rounded-full bg-muted p-0.5"
          >
            <ViewModeButton
              active={!is3D}
              onClick={() => onSet3D(false)}
              icon={MapIcon}
              label="2D"
              title="Flat map view"
            />
            <ViewModeButton
              active={is3D}
              onClick={() => onSet3D(true)}
              icon={Box}
              label="3D"
              title="Photorealistic 3D view"
            />
          </div>

          {/* Theme toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onToggleTheme}
                className="relative h-8 w-8 rounded-full"
                aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              >
                <Sun
                  className={cn(
                    "absolute h-4 w-4 transition-all duration-300",
                    isDark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
                  )}
                />
                <Moon
                  className={cn(
                    "absolute h-4 w-4 transition-all duration-300",
                    isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
                  )}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{isDark ? "Light mode" : "Dark mode"}</TooltipContent>
          </Tooltip>

          {/* AI chat toggle */}
          <Button
            size="sm"
            variant={isChatOpen ? "secondary" : "default"}
            onClick={onToggleChat}
            aria-pressed={isChatOpen}
            className="h-8 gap-1.5 rounded-full px-3 text-xs"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">AI Assistant</span>
          </Button>
        </div>
      </header>
    </TooltipProvider>
  );
}
