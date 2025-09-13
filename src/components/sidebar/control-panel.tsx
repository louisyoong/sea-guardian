"use client";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import type { OverlayState, Species } from "@/lib/types";
import { speciesInfo } from "@/lib/species";
import { Route, Shield } from "lucide-react";

type ControlPanelProps = {
  overlays: OverlayState;
  setOverlays: React.Dispatch<React.SetStateAction<OverlayState>>;
};

const LayerToggle = ({
  id,
  label,
  checked,
  onCheckedChange,
  icon: Icon,
}: {
  id: string;
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  icon: React.ElementType;
}) => (
  <div className="flex items-center justify-between rounded-lg bg-secondary p-3">
    <Label htmlFor={id} className="flex items-center gap-3">
      <Icon className="h-5 w-5 text-secondary-foreground" />
      <span>{label}</span>
    </Label>
    <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
  </div>
);

export default function ControlPanel({
  overlays,
  setOverlays,
}: ControlPanelProps) {
  const handleToggle = (layer: keyof OverlayState) => {
    setOverlays((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Map Layers</SidebarGroupLabel>
      <SidebarGroupContent className="space-y-3 p-2">
        <h3 className="text-sm font-medium text-muted-foreground">
          Species Sightings
        </h3>
        {Object.keys(speciesInfo).map((key) => {
          const speciesKey = key as Species;
          const { name, icon } = speciesInfo[speciesKey];
          return (
            <LayerToggle
              key={speciesKey}
              id={speciesKey}
              label={name}
              checked={overlays[speciesKey]}
              onCheckedChange={() => handleToggle(speciesKey)}
              icon={icon}
            />
          );
        })}

        <h3 className="pt-2 text-sm font-medium text-muted-foreground">
          Zones & Routes
        </h3>
        <LayerToggle
          id="protected-zones"
          label="Protected Zones"
          checked={overlays.protectedZones}
          onCheckedChange={() => handleToggle("protectedZones")}
          icon={Shield}
        />
        <LayerToggle
          id="observation-routes"
          label="Observation Routes"
          checked={overlays.observationRoutes}
          onCheckedChange={() => handleToggle("observationRoutes")}
          icon={Route}
        />
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
