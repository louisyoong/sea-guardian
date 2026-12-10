"use client";

import { Switch } from "@/components/ui/switch";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { OverlayState, Species } from "@/lib/types";
import { speciesInfo } from "@/lib/species";
import { Binoculars, Layers, Route, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  observationRoutes,
  protectedZones,
  speciesSightings,
} from "@/lib/map-data";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const sightingCount = (species: Species) =>
  speciesSightings.features.filter((f) => f.properties?.species === species)
    .length;

type ControlPanelProps = {
  overlays: OverlayState;
  setOverlays: React.Dispatch<React.SetStateAction<OverlayState>>;
};

const ZONE_LAYERS: {
  key: keyof OverlayState;
  label: string;
  description: string;
  icon: React.ElementType;
  color: string;
}[] = [
  {
    key: "protectedZones",
    label: "Protected Zones",
    description: plural(protectedZones.features.length, "conservation area"),
    icon: Shield,
    color: "#22c55e",
  },
  {
    key: "observationRoutes",
    label: "Observation Routes",
    description: plural(observationRoutes.features.length, "survey route"),
    icon: Route,
    color: "#3b82f6",
  },
];

const LayerCard = ({
  id,
  label,
  description,
  checked,
  onToggle,
  icon: Icon,
  color,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
  icon: React.ElementType;
  color: string;
}) => (
  <SidebarMenuItem>
    {/* Collapsed sidebar: icon-only button with tooltip */}
    <SidebarMenuButton
      tooltip={`${label} · ${checked ? "on" : "off"}`}
      onClick={onToggle}
      className="hidden h-9 w-9 justify-center group-data-[collapsible=icon]:flex"
      aria-pressed={checked}
    >
      <Icon
        className={cn("h-4 w-4 transition-opacity", !checked && "opacity-40")}
        style={{ color }}
      />
    </SidebarMenuButton>

    {/* Expanded sidebar: full card */}
    <label
      htmlFor={id}
      className={cn(
        "group/layer flex cursor-pointer items-center gap-3 rounded-xl border p-2 transition-all group-data-[collapsible=icon]:hidden",
        checked
          ? "border-transparent bg-sidebar-accent shadow-sm"
          : "border-dashed border-sidebar-border bg-transparent hover:bg-sidebar-accent/50"
      )}
      style={checked ? { boxShadow: `inset 3px 0 0 ${color}` } : undefined}
    >
      <span
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all",
          !checked && "grayscale"
        )}
        style={{
          backgroundColor: `color-mix(in srgb, ${color} ${checked ? 18 : 8}%, transparent)`,
          color,
        }}
      >
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block truncate text-[13px] font-medium leading-tight",
            !checked && "text-muted-foreground"
          )}
        >
          {label}
        </span>
        <span className="block truncate text-[11px] leading-tight text-muted-foreground">
          {description}
        </span>
      </span>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onToggle}
        className="scale-90"
      />
    </label>
  </SidebarMenuItem>
);

const SectionLabel = ({
  icon: Icon,
  children,
  count,
}: {
  icon: React.ElementType;
  children: React.ReactNode;
  count: string;
}) => (
  <SidebarGroupLabel className="flex items-center justify-between pr-1 text-[11px] font-semibold uppercase tracking-wider">
    <span className="flex items-center gap-1.5">
      <Icon className="h-3.5 w-3.5" />
      {children}
    </span>
    <span className="rounded-full bg-sidebar-accent px-1.5 py-0.5 text-[10px] font-semibold normal-case tracking-normal text-muted-foreground">
      {count}
    </span>
  </SidebarGroupLabel>
);

export default function ControlPanel({
  overlays,
  setOverlays,
}: ControlPanelProps) {
  const handleToggle = (layer: keyof OverlayState) => {
    setOverlays((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  const speciesKeys = Object.keys(speciesInfo) as Species[];
  const speciesOn = speciesKeys.filter((k) => overlays[k]).length;
  const zonesOn = ZONE_LAYERS.filter((z) => overlays[z.key]).length;

  return (
    <>
      <SidebarGroup>
        <SectionLabel icon={Binoculars} count={`${speciesOn}/${speciesKeys.length}`}>
          Species Sightings
        </SectionLabel>
        <SidebarGroupContent>
          <SidebarMenu className="gap-1.5">
            {speciesKeys.map((speciesKey) => {
              const { name, icon, color } = speciesInfo[speciesKey];
              return (
                <LayerCard
                  key={speciesKey}
                  id={speciesKey}
                  label={name}
                  description={plural(sightingCount(speciesKey), "sighting")}
                  checked={overlays[speciesKey]}
                  onToggle={() => handleToggle(speciesKey)}
                  icon={icon}
                  color={color}
                />
              );
            })}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

      <SidebarGroup>
        <SectionLabel icon={Layers} count={`${zonesOn}/${ZONE_LAYERS.length}`}>
          Zones & Routes
        </SectionLabel>
        <SidebarGroupContent>
          <SidebarMenu className="gap-1.5">
            {ZONE_LAYERS.map((layer) => (
              <LayerCard
                key={layer.key}
                id={layer.key}
                label={layer.label}
                description={layer.description}
                checked={overlays[layer.key]}
                onToggle={() => handleToggle(layer.key)}
                icon={layer.icon}
                color={layer.color}
              />
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </>
  );
}
