"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { HOSPITALS } from "@/lib/emergency-data";
import { useThemeContext } from "@/components/theme-context";

declare global {
  interface Window {
    L: typeof import("leaflet");
  }
}

interface LiveTrackingMapProps {
  driverName?: string;
  vehicleNumber?: string;
  status?: string;
  initialEtaMinutes?: number;
  patientLocation?: { lat: number; lng: number };
  destinationHospitalId?: string;
  showAllEmergencies?: boolean;
  emergencyMarkers?: Array<{
    lat: number;
    lng: number;
    label: string;
    type: string;
    color: string;
  }>;
  showHeatmap?: boolean;
  heatmapData?: Array<{ lat: number; lng: number; intensity: number }>;
}

const HYDERABAD_CENTER: [number, number] = [17.385, 78.4867];
const PATIENT_DEFAULT: [number, number] = [17.375, 78.475];

const DARK_TILES = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
const LIGHT_TILES = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const OSRM_BASE = "https://router.project-osrm.org/route/v1/driving";

const TURN_ICONS: Record<string, string> = {
  straight: "&#8593;",
  "slight left": "&#8598;",
  "slight right": "&#8599;",
  left: "&#8592;",
  right: "&#8594;",
  "sharp left": "&#8601;",
  "sharp right": "&#8600;",
  uturn: "&#8635;",
  depart: "&#9654;",
  arrive: "&#9632;",
  roundabout: "&#8635;",
  fork: "&#8599;",
  merge: "&#8594;",
};

function getTurnIcon(modifier: string | undefined, type: string): string {
  if (type === "depart") return TURN_ICONS.depart;
  if (type === "arrive") return TURN_ICONS.arrive;
  if (type === "roundabout" || type === "rotary") return TURN_ICONS.roundabout;
  if (modifier && TURN_ICONS[modifier]) return TURN_ICONS[modifier];
  return TURN_ICONS.straight;
}

function decodePolyline(encoded: string): [number, number][] {
  const coords: [number, number][] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    const dlat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    shift = 0;
    result = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    const dlng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    coords.push([lat / 1e5, lng / 1e5]);
  }
  return coords;
}

function loadLeaflet(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.L) {
      resolve();
      return;
    }
    const existingLink = document.querySelector('link[href*="leaflet"]');
    if (!existingLink) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      link.crossOrigin = "anonymous";
      document.head.appendChild(link);
    }
    const existingScript = document.querySelector('script[src*="leaflet"]');
    if (existingScript) {
      const check = setInterval(() => {
        if (window.L) { clearInterval(check); resolve(); }
      }, 100);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.crossOrigin = "anonymous";
    script.onload = () => {
      const check = setInterval(() => {
        if (window.L) { clearInterval(check); resolve(); }
      }, 50);
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function createIcon(
  L: typeof import("leaflet"),
  type: "ambulance" | "hospital" | "patient" | "destination"
) {
  const configs = {
    ambulance: {
      html: `<div style="width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#dc2626,#ef4444);display:flex;align-items:center;justify-content:center;box-shadow:0 0 20px rgba(220,38,38,0.7),0 0 40px rgba(220,38,38,0.3);animation:ambulanceBlink 1s ease-in-out infinite;border:3px solid #fca5a5;">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 10H6"/><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14"/><path d="M8 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/><path d="M18 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg></div>`,
      size: [44, 44] as [number, number],
      anchor: [22, 22] as [number, number],
    },
    hospital: {
      html: `<div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#dc2626,#b91c1c);display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.3);border:2px solid #fca5a5;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="none"><rect x="10" y="4" width="4" height="16" rx="1"/><rect x="4" y="10" width="16" height="4" rx="1"/></svg></div>`,
      size: [32, 32] as [number, number],
      anchor: [16, 16] as [number, number],
    },
    patient: {
      html: `<div style="position:relative;width:32px;height:32px;">
        <div style="position:absolute;inset:0;border-radius:50%;background:rgba(37,99,235,0.3);animation:patientPulse 2s ease-in-out infinite;"></div>
        <div style="position:absolute;inset:4px;border-radius:50%;background:linear-gradient(135deg,#2563eb,#3b82f6);display:flex;align-items:center;justify-content:center;box-shadow:0 0 12px rgba(37,99,235,0.5);border:2px solid #93c5fd;">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        </div></div>`,
      size: [32, 32] as [number, number],
      anchor: [16, 32] as [number, number],
    },
    destination: {
      html: `<div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#16a34a,#22c55e);display:flex;align-items:center;justify-content:center;box-shadow:0 0 14px rgba(22,163,74,0.5);border:2px solid #86efac;">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>`,
      size: [36, 36] as [number, number],
      anchor: [18, 36] as [number, number],
    },
  };
  const cfg = configs[type];
  return L.divIcon({
    html: cfg.html,
    className: "",
    iconSize: cfg.size,
    iconAnchor: cfg.anchor,
  });
}

interface TurnInstruction {
  text: string;
  distance: string;
  modifier?: string;
  type: string;
}

interface RouteInfo {
  distance: string;
  duration: string;
  summary: string;
  coords: [number, number][];
  steps: TurnInstruction[];
}

async function fetchOSRMRoute(
  from: [number, number],
  to: [number, number]
): Promise<{ primary: RouteInfo; alternatives: RouteInfo[] } | null> {
  try {
    const url = `${OSRM_BASE}/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=polyline&steps=true&alternatives=2`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.routes || data.routes.length === 0) return null;

    function parseRoute(route: Record<string, unknown>): RouteInfo {
      const dist = route.distance as number;
      const dur = route.duration as number;
      const geom = route.geometry as string;
      const coords = decodePolyline(geom);
      const legs = route.legs as Array<{ steps: Array<Record<string, unknown>>; summary: string }>;
      const summary = legs[0]?.summary || "Hyderabad Route";

      const steps: TurnInstruction[] = [];
      if (legs[0]?.steps) {
        for (const step of legs[0].steps) {
          const maneuver = step.maneuver as { modifier?: string; type: string } | undefined;
          steps.push({
            text: (step.name as string) || "Unnamed road",
            distance: dist < 1000
              ? `${Math.round(step.distance as number)}m`
              : `${((step.distance as number) / 1000).toFixed(1)}km`,
            modifier: maneuver?.modifier,
            type: maneuver?.type || "straight",
          });
        }
      }

      return {
        distance: dist >= 1000 ? `${(dist / 1000).toFixed(1)} km` : `${Math.round(dist)} m`,
        duration: `${Math.round(dur / 60)} min`,
        summary: summary
          .split(",")
          .map((s: string) => s.trim())
          .filter(Boolean)
          .slice(0, 3)
          .join(" → ") || "NH65 → Outer Ring Road → Rajiv Rahadari",
        coords,
        steps,
      };
    }

    const primary = parseRoute(data.routes[0]);
    const alternatives = data.routes.slice(1, 3).map(parseRoute);
    return { primary, alternatives };
  } catch {
    return null;
  }
}

export function LiveTrackingMap({
  driverName = "Ravi Kumar",
  vehicleNumber = "TS 09 AA 1234",
  status = "En Route",
  initialEtaMinutes = 12,
  patientLocation,
  destinationHospitalId = "apollo",
  showAllEmergencies = false,
  emergencyMarkers,
  showHeatmap = false,
  heatmapData,
}: LiveTrackingMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const tileLayerRef = useRef<import("leaflet").TileLayer | null>(null);
  const ambulanceMarkerRef = useRef<import("leaflet").Marker | null>(null);
  const routeCoordsRef = useRef<[number, number][]>([]);
  const routeIndexRef = useRef(0);
  const etaRef = useRef(initialEtaMinutes * 60);
  const statusRef = useRef(status);
  const [isLoaded, setIsLoaded] = useState(false);
  const [etaDisplay, setEtaDisplay] = useState(initialEtaMinutes * 60);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [turnSteps, setTurnSteps] = useState<TurnInstruction[]>([]);
  const [showTurns, setShowTurns] = useState(false);
  const { isDark } = useThemeContext();

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  // Switch tiles when theme changes
  useEffect(() => {
    if (mapRef.current && tileLayerRef.current) {
      tileLayerRef.current.setUrl(isDark ? DARK_TILES : LIGHT_TILES);
    }
  }, [isDark]);

  const initMap = useCallback(async () => {
    if (!mapContainerRef.current || mapRef.current) return;

    try {
      await loadLeaflet();
    } catch {
      return;
    }

    const L = window.L;
    if (!L || !mapContainerRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: HYDERABAD_CENTER,
      zoom: 13,
      zoomControl: true,
      attributionControl: true,
    });

    const tileLayer = L.tileLayer(isDark ? DARK_TILES : LIGHT_TILES, {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);

    tileLayerRef.current = tileLayer;
    mapRef.current = map;

    const patientCoords: [number, number] = patientLocation
      ? [patientLocation.lat, patientLocation.lng]
      : PATIENT_DEFAULT;

    // Patient (incident) marker with pulsing red dot
    L.marker(patientCoords, { icon: createIcon(L, "patient") })
      .addTo(map)
      .bindPopup(
        `<div style="font-family:system-ui;padding:4px;"><strong style="color:#2563eb;">Incident Location</strong><br/><span style="font-size:12px;color:#64748b;">Patient pickup point</span></div>`
      );

    const destHospital = HOSPITALS.find((h) => h.id === destinationHospitalId) || HOSPITALS[0];

    // Destination hospital marker (green)
    L.marker([destHospital.lat, destHospital.lng], { icon: createIcon(L, "destination") })
      .addTo(map)
      .bindPopup(
        `<div style="font-family:system-ui;padding:4px;"><strong style="color:#16a34a;">${destHospital.name}</strong><br/><span style="font-size:12px;color:#64748b;">Destination Hospital</span></div>`
      );

    // Other hospitals (red cross)
    HOSPITALS.filter((h) => h.id !== destinationHospitalId).forEach((hospital) => {
      L.marker([hospital.lat, hospital.lng], { icon: createIcon(L, "hospital") })
        .addTo(map)
        .bindPopup(
          `<div style="font-family:system-ui;padding:4px;"><strong style="color:#dc2626;">${hospital.name}</strong><br/><span style="font-size:12px;color:#64748b;">${hospital.area}, Hyderabad</span></div>`
        );
    });

    // Fetch OSRM route
    const routeResult = await fetchOSRMRoute(patientCoords, [destHospital.lat, destHospital.lng]);

    if (routeResult) {
      // Draw alternative routes first (grey, thinner)
      routeResult.alternatives.forEach((alt) => {
        L.polyline(alt.coords, {
          color: "#94a3b8",
          weight: 5,
          opacity: 0.4,
          lineCap: "round",
          lineJoin: "round",
        }).addTo(map).bindPopup(
          `<div style="font-family:system-ui;padding:4px;"><span style="font-size:12px;color:#64748b;">Alternative: ${alt.distance} | ${alt.duration}</span></div>`
        );
      });

      // Draw primary route (bold red)
      L.polyline(routeResult.primary.coords, {
        color: "#dc2626",
        weight: 7,
        opacity: 0.85,
        lineCap: "round",
        lineJoin: "round",
      }).addTo(map);

      routeCoordsRef.current = routeResult.primary.coords;
      setRouteInfo(routeResult.primary);
      setTurnSteps(routeResult.primary.steps);

      // Fit map to route bounds
      const bounds = L.latLngBounds(routeResult.primary.coords);
      map.fitBounds(bounds, { padding: [40, 40] });
    } else {
      // Fallback: draw straight line if OSRM fails
      const fallbackCoords: [number, number][] = [patientCoords, [destHospital.lat, destHospital.lng]];
      L.polyline(fallbackCoords, {
        color: "#dc2626",
        weight: 5,
        opacity: 0.7,
        dashArray: "10, 8",
      }).addTo(map);
      routeCoordsRef.current = fallbackCoords;
    }

    // Emergency markers for admin view
    if (showAllEmergencies && emergencyMarkers) {
      emergencyMarkers.forEach((em) => {
        const emIcon = L.divIcon({
          html: `<div style="width:24px;height:24px;border-radius:50%;background:${em.color};display:flex;align-items:center;justify-content:center;box-shadow:0 0 10px ${em.color}80;border:2px solid white;animation:ambulanceBlink 1.5s ease-in-out infinite;">
            <span style="font-size:10px;color:white;font-weight:bold;">${em.type[0]}</span></div>`,
          className: "",
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });
        L.marker([em.lat, em.lng], { icon: emIcon })
          .addTo(map)
          .bindPopup(`<div style="font-family:system-ui;padding:4px;"><strong>${em.label}</strong><br/><span style="font-size:11px;color:#64748b;">${em.type}</span></div>`);
      });
    }

    // Heatmap overlay (colored circles)
    if (showHeatmap && heatmapData) {
      heatmapData.forEach((pt) => {
        const colors = ["#22c55e", "#eab308", "#f97316", "#ef4444", "#dc2626"];
        const colorIdx = Math.min(Math.floor(pt.intensity * (colors.length - 1)), colors.length - 1);
        L.circle([pt.lat, pt.lng], {
          radius: 400 + pt.intensity * 600,
          color: "transparent",
          fillColor: colors[colorIdx],
          fillOpacity: 0.25 + pt.intensity * 0.2,
        }).addTo(map);
      });
    }

    // Ambulance marker
    const startPos = routeCoordsRef.current.length > 0 ? routeCoordsRef.current[0] : patientCoords;
    const ambulanceMarker = L.marker(startPos, {
      icon: createIcon(L, "ambulance"),
      zIndexOffset: 1000,
    }).addTo(map);

    ambulanceMarker
      .bindPopup(
        buildPopupContent(driverName, vehicleNumber, statusRef.current, etaRef.current),
        { className: "ambulance-popup", closeButton: false, autoClose: false, closeOnClick: false }
      )
      .openPopup();

    ambulanceMarkerRef.current = ambulanceMarker;

    // Animate ambulance along road route
    const totalPoints = routeCoordsRef.current.length;
    const moveInterval = setInterval(() => {
      if (totalPoints <= 1) return;
      routeIndexRef.current = (routeIndexRef.current + 1) % totalPoints;
      const nextPoint = routeCoordsRef.current[routeIndexRef.current];
      if (ambulanceMarkerRef.current) {
        const cur = ambulanceMarkerRef.current.getLatLng();
        animateMarker(ambulanceMarkerRef.current, [cur.lat, cur.lng], nextPoint, 1800);
      }
    }, 2000);

    // ETA countdown
    const etaInterval = setInterval(() => {
      if (etaRef.current > 0) {
        etaRef.current -= 1;
        setEtaDisplay(etaRef.current);
        if (ambulanceMarkerRef.current) {
          ambulanceMarkerRef.current.setPopupContent(
            buildPopupContent(driverName, vehicleNumber, statusRef.current, etaRef.current)
          );
        }
      }
    }, 1000);

    setIsLoaded(true);

    return () => {
      clearInterval(moveInterval);
      clearInterval(etaInterval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [driverName, vehicleNumber, patientLocation, destinationHospitalId, showAllEmergencies, showHeatmap]);

  useEffect(() => {
    const cleanup = initMap();
    return () => {
      cleanup?.then((fn) => fn?.());
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [initMap]);

  useEffect(() => {
    if (ambulanceMarkerRef.current) {
      ambulanceMarkerRef.current.setPopupContent(
        buildPopupContent(driverName, vehicleNumber, status, etaRef.current)
      );
    }
  }, [status, driverName, vehicleNumber]);

  const mins = Math.floor(etaDisplay / 60);
  const secs = etaDisplay % 60;

  return (
    <div className="relative overflow-hidden rounded-xl border border-border">
      {!isLoaded && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-card">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emergency border-t-transparent" />
          <p className="text-xs text-muted-foreground">Loading live map...</p>
        </div>
      )}

      {/* Top distance/ETA bar */}
      {routeInfo && (
        <div className="absolute top-3 left-3 z-[1000] flex items-center gap-3 rounded-lg bg-card/95 px-4 py-2.5 backdrop-blur-sm border border-border shadow-lg">
          <div className="flex flex-col">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Distance</span>
            <span className="font-mono text-sm font-bold text-foreground">{routeInfo.distance}</span>
          </div>
          <div className="h-8 w-px bg-border" />
          <div className="flex flex-col">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">ETA</span>
            <span className="font-mono text-sm font-bold text-emergency">
              {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
            </span>
          </div>
          <div className="h-8 w-px bg-border" />
          <div className="flex flex-col">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Status</span>
            <span className="text-xs font-semibold text-foreground">{status}</span>
          </div>
        </div>
      )}

      <div className="flex">
        {/* Turn-by-turn panel */}
        {showTurns && turnSteps.length > 0 && (
          <div className="w-64 shrink-0 overflow-y-auto border-r border-border bg-card" style={{ maxHeight: "500px" }}>
            <div className="sticky top-0 bg-card border-b border-border px-3 py-2.5 z-10">
              <p className="text-xs font-bold text-foreground">Turn-by-Turn Directions</p>
              {routeInfo && (
                <p className="text-[10px] text-muted-foreground mt-0.5">{routeInfo.summary}</p>
              )}
            </div>
            <div className="flex flex-col">
              {turnSteps.map((step, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-2.5 px-3 py-2.5 border-b border-border/50 ${i === 0 ? "bg-emergency/5" : ""}`}
                >
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-secondary text-foreground">
                    <span
                      className="text-sm"
                      dangerouslySetInnerHTML={{ __html: getTurnIcon(step.modifier, step.type) }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground leading-tight truncate">
                      {step.type === "depart" ? "Start" : step.type === "arrive" ? "Arrive at destination" : step.text}
                    </p>
                    <p className="text-[10px] text-muted-foreground">{step.distance}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Map container */}
        <div
          ref={mapContainerRef}
          className="h-[500px] flex-1"
          style={{ background: isDark ? "#1a1a2e" : "#e8e8e8" }}
        />
      </div>

      {/* LIVE badge */}
      <div className="absolute top-3 right-3 z-[1000] flex items-center gap-1.5 rounded-full bg-emergency/90 px-3 py-1.5 backdrop-blur-sm">
        <div className="h-2 w-2 rounded-full bg-emergency-foreground animate-pulse" />
        <span className="text-[11px] font-semibold text-emergency-foreground tracking-wide">LIVE TRACKING</span>
      </div>

      {/* Directions toggle */}
      {turnSteps.length > 0 && (
        <button
          onClick={() => setShowTurns((v) => !v)}
          className="absolute top-14 right-3 z-[1000] flex items-center gap-1.5 rounded-lg bg-card/90 px-3 py-1.5 backdrop-blur-sm border border-border text-xs font-medium text-foreground hover:bg-card transition-colors"
        >
          <span dangerouslySetInnerHTML={{ __html: "&#9776;" }} />
          {showTurns ? "Hide" : "Directions"}
        </button>
      )}

      {/* Route summary panel */}
      {routeInfo && (
        <div className="absolute bottom-3 left-3 z-[1000] flex flex-col gap-1 rounded-lg bg-card/95 px-3 py-2 backdrop-blur-sm border border-border shadow-lg max-w-64">
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-emergency" />
            <span className="text-[10px] font-semibold text-foreground uppercase tracking-wider">Shortest Route</span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-tight">{routeInfo.summary}</p>
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <span>{routeInfo.distance}</span>
            <span>{"/"}</span>
            <span>{routeInfo.duration}</span>
          </div>
        </div>
      )}

      {/* Coordinate overlay */}
      <div className="absolute bottom-3 right-3 z-[1000] rounded-lg bg-card/90 px-2.5 py-1.5 backdrop-blur-sm border border-border">
        <span className="text-[10px] text-muted-foreground font-mono">
          {"17.3850\u00B0N, 78.4867\u00B0E"}
        </span>
      </div>

      <style jsx global>{`
        @keyframes ambulanceBlink {
          0%, 100% { box-shadow: 0 0 16px rgba(220,38,38,0.6), 0 0 32px rgba(220,38,38,0.3); }
          50% { box-shadow: 0 0 28px rgba(220,38,38,0.9), 0 0 56px rgba(220,38,38,0.5); }
        }
        @keyframes patientPulse {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50% { transform: scale(1.8); opacity: 0; }
        }
        .ambulance-popup .leaflet-popup-content-wrapper {
          background: var(--card, #1e1e2e);
          color: var(--foreground, #e2e8f0);
          border-radius: 12px;
          border: 1px solid var(--border, #334155);
          box-shadow: 0 8px 32px rgba(0,0,0,0.4);
        }
        .ambulance-popup .leaflet-popup-tip {
          background: var(--card, #1e1e2e);
          border: 1px solid var(--border, #334155);
        }
        .leaflet-control-zoom a {
          background: var(--card, #1e1e2e) !important;
          color: var(--foreground, #e2e8f0) !important;
          border-color: var(--border, #334155) !important;
        }
        .leaflet-control-zoom a:hover {
          background: var(--secondary, #2d2d3f) !important;
        }
        .leaflet-control-attribution {
          background: rgba(30,30,46,0.8) !important;
          color: #64748b !important;
          font-size: 10px !important;
        }
        .leaflet-control-attribution a {
          color: #94a3b8 !important;
        }
      `}</style>
    </div>
  );
}

function buildPopupContent(
  driverName: string,
  vehicleNumber: string,
  currentStatus: string,
  etaSeconds: number
) {
  const mins = Math.floor(etaSeconds / 60);
  const secs = etaSeconds % 60;
  const etaStr = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  const statusColor =
    currentStatus === "En Route" ? "#3b82f6" : currentStatus === "At Scene" ? "#f59e0b" : "#22c55e";

  return `
    <div style="font-family:system-ui,-apple-system,sans-serif;padding:6px 2px;min-width:190px;">
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;">
        <div style="width:8px;height:8px;border-radius:50%;background:${statusColor};box-shadow:0 0 6px ${statusColor};"></div>
        <span style="font-size:13px;font-weight:700;">${driverName}</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:11px;color:#94a3b8;">Vehicle</span>
          <span style="font-size:12px;font-weight:600;font-family:monospace;">${vehicleNumber}</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:11px;color:#94a3b8;">ETA</span>
          <span style="font-size:14px;font-weight:700;color:#dc2626;font-family:monospace;">${etaStr}</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:11px;color:#94a3b8;">Status</span>
          <span style="font-size:12px;font-weight:600;color:${statusColor};">${currentStatus}</span>
        </div>
      </div>
    </div>
  `;
}

function animateMarker(
  marker: import("leaflet").Marker,
  from: [number, number],
  to: [number, number],
  duration: number
) {
  const startTime = performance.now();
  const dLat = to[0] - from[0];
  const dLng = to[1] - from[1];

  function step(currentTime: number) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 0.5 - Math.cos(progress * Math.PI) / 2;
    marker.setLatLng([from[0] + dLat * eased, from[1] + dLng * eased]);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
