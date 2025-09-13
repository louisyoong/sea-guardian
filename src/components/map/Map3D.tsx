// components/map/Map3D.tsx
"use client";

import { useEffect, useRef } from "react";

const SCRIPT_ID = "google-maps-js-beta";

type Map3DProps = {
  center?: { lat: number; lng: number; altitude?: number }; // passed from 2D
  heading?: number;
  tilt?: number;
  range?: number;
  mode?: "HYBRID" | "SATELLITE" | "VECTOR";
  className?: string;
  style?: React.CSSProperties;
};

export default function Map3D({
  center,
  heading = 25,
  tilt = 70,
  range = 1200,
  mode = "HYBRID",
  className,
  style,
}: Map3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mapElRef = useRef<any>(null);

  // ensure there's an altitude (3D camera needs one)
  const effectiveCenter = {
    lat: center?.lat ?? 35.5,
    lng: center?.lng ?? 139.9,
    altitude: center?.altitude ?? 2300,
  };

  useEffect(() => {
    if (!ref.current) return;

    const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!API_KEY) {
      console.error("Missing NEXT_PUBLIC_GOOGLE_MAPS_API_KEY");
      return;
    }

    const ensureScript = () =>
      new Promise<void>((resolve, reject) => {
        if ((window as any).google?.maps?.importLibrary) return resolve();

        let script = document.getElementById(
          SCRIPT_ID
        ) as HTMLScriptElement | null;
        if (!script) {
          script = document.createElement("script");
          script.id = SCRIPT_ID;
          script.async = true;
          script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&v=beta&libraries=maps3d`;
          script.onerror = () =>
            reject(new Error("Failed to load Google Maps JS"));
          document.head.appendChild(script);
        }
        script.onload = () => resolve();
      });

    const init = async () => {
      await ensureScript();

      const { Map3DElement, MapMode, Marker3DElement } = await (
        window as any
      ).google.maps.importLibrary("maps3d");

      // Clean up previous
      if (mapElRef.current) {
        try {
          mapElRef.current.remove();
        } catch {}
        mapElRef.current = null;
      }

      const map3d = new Map3DElement({
        center: effectiveCenter,
        mode: MapMode[mode],
        tilt,
        range,
        heading,
      });

      ref.current!.appendChild(map3d);
      mapElRef.current = map3d;

      // Optional: marker at center
      const marker = new Marker3DElement({
        position: { ...effectiveCenter },
        altitudeMode: "absolute",
        label: "Center",
      });
      map3d.append(marker);
    };

    init();

    return () => {
      if (mapElRef.current) {
        try {
          mapElRef.current.remove();
        } catch {}
        mapElRef.current = null;
      }
    };
  }, [
    effectiveCenter.lat,
    effectiveCenter.lng,
    effectiveCenter.altitude,
    heading,
    tilt,
    range,
    mode,
  ]);

  return (
    <div
      ref={ref}
      className={className}
      style={{ width: "100%", height: "100%", ...style }}
    />
  );
}
