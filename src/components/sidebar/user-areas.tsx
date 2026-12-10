"use client";

import { MapPin, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  SidebarGroup,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import type { UserPolygon } from "@/lib/types";
import { formatCoordinate, polygonCenter } from "@/lib/polygon-utils";

type UserAreasProps = {
  areas: UserPolygon[];
  onRemove: (id: string) => void;
  onClear: () => void;
};

export default function UserAreas({ areas, onRemove, onClear }: UserAreasProps) {
  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupContent className="space-y-2 p-2">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            My Areas
            {areas.length > 0 && (
              <span className="rounded-full bg-accent/20 px-1.5 text-[10px] font-semibold text-accent">
                {areas.length}
              </span>
            )}
          </h3>
          {areas.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 gap-1 px-2 text-xs text-muted-foreground hover:text-destructive"
              onClick={onClear}
            >
              <Trash2 size={12} />
              Clear
            </Button>
          )}
        </div>

        {areas.length === 0 ? (
          <div className="flex items-start gap-2 rounded-lg border border-dashed border-border p-2 text-xs text-muted-foreground">
            <MapPin size={14} className="mt-0.5 shrink-0" />
            <span>
              Ask the AI assistant with coordinates, e.g.{" "}
              <em>"Show me 26.185, 127.6"</em>, to mark an area on the map.
            </span>
          </div>
        ) : (
          <ul className="space-y-1.5">
            {areas.map((area) => (
              <li
                key={area.id}
                className="group/area flex items-center gap-2 rounded-lg bg-secondary p-1.5 pl-2"
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full ring-2 ring-background"
                  style={{ backgroundColor: area.color }}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium" title={area.name}>
                    {area.name.replace(/\s[\d.]+°[NS],.*$/, "")}
                  </p>
                  <p className="font-mono text-[10px] text-muted-foreground">
                    {formatCoordinate(polygonCenter(area.coordinates))}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0 text-muted-foreground opacity-60 hover:text-destructive group-hover/area:opacity-100"
                  onClick={() => area.id && onRemove(area.id)}
                  aria-label={`Remove ${area.name}`}
                >
                  <X size={14} />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
