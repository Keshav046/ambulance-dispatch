"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Building2,
  Clock,
  MapPin,
  Siren,
  TrendingUp,
  Users,
  Flame,
  Radio,
} from "lucide-react";
import {
  HOSPITALS,
  DRIVER_NAMES,
  AMBULANCE_IDS,
  formatIST,
  generateRequestId,
  type EmergencyType,
} from "@/lib/emergency-data";
import { LiveTrackingMap } from "@/components/live-tracking-map";

// ---- Types ----
interface ActiveEmergency {
  id: string;
  patientName: string;
  type: EmergencyType;
  lat: number;
  lng: number;
  area: string;
  driver: string;
  ambulance: string;
  hospital: string;
  eta: number;
  status: string;
}

// ---- Mock Data ----
const EMERGENCY_COLORS: Record<EmergencyType, string> = {
  Cardiac: "#ef4444",
  Accident: "#f59e0b",
  Stroke: "#3b82f6",
  "Fire Burn": "#f97316",
  Maternity: "#22c55e",
  Other: "#a855f7",
};

const ACTIVE_EMERGENCIES: ActiveEmergency[] = [
  {
    id: generateRequestId(),
    patientName: "Rajesh Sharma",
    type: "Cardiac",
    lat: 17.4156,
    lng: 78.4347,
    area: "Banjara Hills",
    driver: DRIVER_NAMES[0],
    ambulance: AMBULANCE_IDS[0],
    hospital: HOSPITALS[0].name,
    eta: 6,
    status: "En Route",
  },
  {
    id: generateRequestId(),
    patientName: "Lakshmi Devi",
    type: "Accident",
    lat: 17.3616,
    lng: 78.4747,
    area: "Dilsukhnagar",
    driver: DRIVER_NAMES[1],
    ambulance: AMBULANCE_IDS[1],
    hospital: HOSPITALS[1].name,
    eta: 12,
    status: "En Route",
  },
  {
    id: generateRequestId(),
    patientName: "Mohammed Irfan",
    type: "Stroke",
    lat: 17.4474,
    lng: 78.3762,
    area: "HITEC City",
    driver: DRIVER_NAMES[2],
    ambulance: AMBULANCE_IDS[2],
    hospital: HOSPITALS[2].name,
    eta: 8,
    status: "At Scene",
  },
  {
    id: generateRequestId(),
    patientName: "Priya Kumari",
    type: "Maternity",
    lat: 17.3850,
    lng: 78.4867,
    area: "Abids",
    driver: DRIVER_NAMES[3],
    ambulance: AMBULANCE_IDS[3],
    hospital: HOSPITALS[3].name,
    eta: 4,
    status: "Patient Loaded",
  },
  {
    id: generateRequestId(),
    patientName: "Suresh Naidu",
    type: "Fire Burn",
    lat: 17.4375,
    lng: 78.4483,
    area: "Begumpet",
    driver: DRIVER_NAMES[4],
    ambulance: AMBULANCE_IDS[4],
    hospital: HOSPITALS[0].name,
    eta: 15,
    status: "En Route",
  },
  {
    id: generateRequestId(),
    patientName: "Anitha Kumari",
    type: "Cardiac",
    lat: 17.3950,
    lng: 78.5350,
    area: "Uppal",
    driver: DRIVER_NAMES[0],
    ambulance: AMBULANCE_IDS[0],
    hospital: HOSPITALS[1].name,
    eta: 18,
    status: "En Route",
  },
  {
    id: generateRequestId(),
    patientName: "Venkat Rao",
    type: "Accident",
    lat: 17.4260,
    lng: 78.4100,
    area: "Jubilee Hills",
    driver: DRIVER_NAMES[1],
    ambulance: AMBULANCE_IDS[1],
    hospital: HOSPITALS[0].name,
    eta: 3,
    status: "At Scene",
  },
];

const HEATMAP_DATA = [
  { lat: 17.385, lng: 78.486, intensity: 0.9 },
  { lat: 17.361, lng: 78.474, intensity: 0.8 },
  { lat: 17.445, lng: 78.498, intensity: 0.4 },
  { lat: 17.415, lng: 78.434, intensity: 0.6 },
  { lat: 17.437, lng: 78.376, intensity: 0.5 },
  { lat: 17.395, lng: 78.535, intensity: 0.3 },
  { lat: 17.426, lng: 78.410, intensity: 0.7 },
  { lat: 17.365, lng: 78.500, intensity: 0.85 },
  { lat: 17.410, lng: 78.460, intensity: 0.55 },
  { lat: 17.440, lng: 78.520, intensity: 0.35 },
  { lat: 17.375, lng: 78.420, intensity: 0.45 },
  { lat: 17.400, lng: 78.510, intensity: 0.65 },
];

const ZONE_STATS = [
  { zone: "Abids / Charminar", cases: 18, color: "text-emergency" },
  { zone: "Dilsukhnagar", cases: 14, color: "text-emergency" },
  { zone: "HITEC City / Madhapur", cases: 11, color: "text-warning-foreground" },
  { zone: "Banjara Hills / Jubilee Hills", cases: 9, color: "text-warning-foreground" },
  { zone: "Secunderabad", cases: 8, color: "text-foreground" },
  { zone: "Begumpet / Ameerpet", cases: 7, color: "text-foreground" },
  { zone: "Uppal / LB Nagar", cases: 6, color: "text-muted-foreground" },
  { zone: "Kukatpally", cases: 5, color: "text-muted-foreground" },
];

const HOSPITAL_CASE_COUNT = HOSPITALS.map((h) => ({
  name: h.area,
  fullName: h.name,
  cases: 8 + Math.floor(Math.random() * 15),
}));

// ---- Main Admin Dashboard ----
export function AdminDashboard() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [totalToday] = useState(73 + Math.floor(Math.random() * 20));
  const avgResponse = 8.4 + +(Math.random() * 3).toFixed(1);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const emergencyMarkers = ACTIVE_EMERGENCIES.map((em) => ({
    lat: em.lat,
    lng: em.lng,
    label: `${em.patientName} (${em.area})`,
    type: em.type,
    color: EMERGENCY_COLORS[em.type],
  }));

  return (
    <div className="flex flex-col gap-4">
      {/* Header Stats */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Dispatch Control Center</p>
          <p className="text-sm font-semibold text-foreground">{formatIST(currentTime)} IST</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="border-emergency/50 bg-emergency/10 text-emergency">
            <Radio className="mr-1 h-3 w-3 animate-pulse" />
            {ACTIVE_EMERGENCIES.length} Active
          </Badge>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-1 p-3">
            <BarChart3 className="h-5 w-5 text-emergency" />
            <span className="text-2xl font-bold text-foreground">{totalToday}</span>
            <span className="text-[10px] text-muted-foreground text-center">Cases Today</span>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-1 p-3">
            <Clock className="h-5 w-5 text-accent" />
            <span className="text-2xl font-bold text-foreground">{avgResponse.toFixed(1)}</span>
            <span className="text-[10px] text-muted-foreground text-center">Avg Response (min)</span>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-1 p-3">
            <Flame className="h-5 w-5 text-warning-foreground" />
            <span className="text-sm font-bold text-foreground text-center">Abids</span>
            <span className="text-[10px] text-muted-foreground text-center">Busiest Area</span>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-1 p-3">
            <Users className="h-5 w-5 text-success" />
            <span className="text-2xl font-bold text-foreground">{DRIVER_NAMES.length}</span>
            <span className="text-[10px] text-muted-foreground text-center">Active Drivers</span>
          </CardContent>
        </Card>
      </div>

      {/* Live Dispatch Map */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-sm text-card-foreground">
              <Siren className="h-4 w-4 text-emergency" />
              Live Dispatch Map
            </CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground">Heatmap</span>
              <Switch checked={showHeatmap} onCheckedChange={setShowHeatmap} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <LiveTrackingMap
            showAllEmergencies={true}
            emergencyMarkers={emergencyMarkers}
            showHeatmap={showHeatmap}
            heatmapData={HEATMAP_DATA}
            driverName="Control Center"
            vehicleNumber="DISPATCH-HQ"
            status="Monitoring"
            initialEtaMinutes={0}
          />
        </CardContent>
      </Card>

      {/* Active Emergencies List */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm text-card-foreground">
            <AlertTriangle className="h-4 w-4 text-emergency" />
            Active Emergencies ({ACTIVE_EMERGENCIES.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="max-h-64">
            <div className="flex flex-col gap-2">
              {ACTIVE_EMERGENCIES.map((em) => (
                <div
                  key={em.id}
                  className="flex items-center justify-between rounded-lg bg-secondary px-3 py-2.5"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ background: EMERGENCY_COLORS[em.type] }}
                    />
                    <div>
                      <p className="text-xs font-semibold text-foreground">{em.patientName}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {em.area} &bull; {em.driver}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className="text-[10px]"
                      style={{
                        borderColor: `${EMERGENCY_COLORS[em.type]}50`,
                        color: EMERGENCY_COLORS[em.type],
                        background: `${EMERGENCY_COLORS[em.type]}10`,
                      }}
                    >
                      {em.type}
                    </Badge>
                    <div className="flex flex-col items-end">
                      <span className="font-mono text-xs font-bold text-emergency">{em.eta}m</span>
                      <span className="text-[10px] text-muted-foreground">{em.status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Zone Heatmap Stats + Hospital Case Count */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Zone Stats */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm text-card-foreground">
              <MapPin className="h-4 w-4 text-emergency" />
              Zone-wise Cases
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1.5">
            {ZONE_STATS.map((zone) => (
              <div key={zone.zone} className="flex items-center justify-between rounded bg-secondary px-3 py-1.5">
                <span className="text-xs text-foreground">{zone.zone}</span>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 rounded-full bg-muted" style={{ width: "60px" }}>
                    <div
                      className="h-full rounded-full bg-emergency transition-all"
                      style={{ width: `${(zone.cases / 20) * 100}%` }}
                    />
                  </div>
                  <span className={`text-xs font-bold ${zone.color} tabular-nums w-6 text-right`}>{zone.cases}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Hospital Case Count */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm text-card-foreground">
              <Building2 className="h-4 w-4 text-accent" />
              Hospital-wise Cases
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1.5">
            {HOSPITAL_CASE_COUNT.map((h) => (
              <div key={h.name} className="flex items-center justify-between rounded bg-secondary px-3 py-2">
                <div>
                  <p className="text-xs font-medium text-foreground">{h.name}</p>
                  <p className="text-[10px] text-muted-foreground">{h.fullName}</p>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-3 w-3 text-success" />
                  <span className="text-sm font-bold text-foreground tabular-nums">{h.cases}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Legend */}
      <Card className="border-border bg-card">
        <CardContent className="p-3">
          <p className="text-[10px] font-medium text-muted-foreground mb-2">Emergency Type Legend</p>
          <div className="flex flex-wrap gap-3">
            {Object.entries(EMERGENCY_COLORS).map(([type, color]) => (
              <div key={type} className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
                <span className="text-[10px] text-foreground">{type}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
