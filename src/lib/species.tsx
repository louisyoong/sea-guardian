// components/species.tsx
import type { SVGProps } from "react";
import type { Species } from "@/lib/types";

const Svg = (p: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 64 64"
    fill="currentColor"
    aria-hidden
    focusable={false}
    width={64}
    height={64}
    {...p}
  />
);

export const WhaleIcon = (props: SVGProps<SVGSVGElement>) => (
  <Svg {...props}>
    <path d="M6 37c0-5 6-9 15-9 1 0 2 0 3 0 2-4 7-7 13-8 4-1 9-1 12 1 2 1 4 2 5 4 1 2 2 4 2 6 0 7-6 12-15 14-7 2-16 3-24 2-7-1-11-4-11-10Zm39-14c-2 0-4 1-4 3s2 3 4 3 4-1 4-3-2-3-4-3Zm-31 6c-4 1-6 3-6 6 0 3 2 5 6 6 4 1 11 1 17 0 7-2 12-5 13-9 0-2 0-4-2-6-3-2-10-1-15 1-2 1-4 2-5 4h-4c-1 0-3 0-4 0Z" />
    <path d="M8 30c-2-1-3-3-3-5 0-2 1-3 2-4 2 1 4 3 5 5l2 3-3 1c-1 0-2 0-3 0Z" />
  </Svg>
);

export const TurtleIcon = (props: SVGProps<SVGSVGElement>) => (
  <Svg {...props}>
    <path d="M32 16c-9 0-16 7-16 16s7 16 16 16 16-7 16-16-7-16-16-16Zm0 6c6 0 10 5 10 10s-4 10-10 10-10-5-10-10 4-10 10-10Z" />
    <path d="M32 10c2 0 4 2 4 4v3h-8v-3c0-2 2-4 4-4Z" />
    <path d="M32 54c-2 0-4-2-4-4v-3h8v3c0 2-2 4-4 4Z" />
    <path d="M9 30c2-3 6-4 9-2l2 1-1 3c-1 3-3 5-6 6l-3 1-2-3c-1-2 0-4 1-6Z" />
    <path d="M55 30c-2-3-6-4-9-2l-2 1 1 3c1 3 3 5 6 6l3 1 2-3c1-2 0-4-1-6Z" />
  </Svg>
);

export const DolphinIcon = (props: SVGProps<SVGSVGElement>) => (
  <Svg {...props}>
    <path d="M10 37c2-8 12-15 23-16 4-6 11-9 18-8l3 1-3 3c-2 2-4 4-5 6 5 2 9 6 9 11 0 1-1 2-2 2-3 0-6-1-9-3-4 7-12 12-22 12-6 0-10-3-12-8Z" />
    <path d="M30 20c-1 2-1 4 1 5 2 0 4-2 5-4-2-1-4-1-6-1Z" />
    <path d="M18 43c2 2 4 3 7 3-3 3-7 4-11 3-1-1-1-2 0-3l4-3Z" />
    <circle cx="47" cy="18.5" r="1.2" />
  </Svg>
);

export const speciesInfo: Record<
  Species,
  { name: string; icon: React.FC<SVGProps<SVGSVGElement>>; color: string }
> = {
  whales: { name: "Whales", icon: WhaleIcon, color: "hsl(210 89% 64%)" },
  turtles: { name: "Sea Turtles", icon: TurtleIcon, color: "hsl(140 60% 48%)" },
  dolphins: { name: "Dolphins", icon: DolphinIcon, color: "hsl(300 89% 64%)" },
};
