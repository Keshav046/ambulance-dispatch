"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  MapPin,
  Clock,
  User,
  Navigation,
  Phone,
  Building2,
  Activity,
  AlertCircle,
  ChevronRight,
  Radio,
} from "lucide-react";
import {
  type DriverStatus,
  type EmergencyRequest,
  HOSPITALS,
  DRIVER_NAMES,
  AMBULANCE_IDS,
  getTrafficMultiplier,
  calculateETA,
  formatIST,
  generateRequestId,
} from "@/lib/emergency-data";
import { LiveTrackingMap } from "@/components/live-tracking-map";

const MOCK_ASSIGNMENTS: EmergencyRequest[] = [
  {
    id: generateRequestId(),
    patientName: "Lakshmi Devi",
    phone: "+91 9876543210",
    address: "12-2-831, Mehdipatnam Main Road",
    pinCode: "500028",
    emergencyType: "Cardiac",
    landmark: "Near Pillar No. 142",
    timestamp: new Date(),
    status: "En Route",
    assignedDriver: DRIVER_NAMES[0],
    assignedAmbulance: AMBULANCE_IDS[0],
    destinationHospital: HOSPITALS[0].name,
    etaMinutes: calculateETA(12),
    patientVitals: {
      heartRate: 105,
      bp: "140/90",
      spo2: 94,
      temperature: 37.2,
    },
  },
];



export function DriverDashboard() {
  const [assignment, setAssignment] = useState(MOCK_ASSIGNMENTS[0]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isOnDuty, setIsOnDuty] = useState(true);
  const [eta, setEta] = useState(assignment.etaMinutes);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setEta((prev) => (prev > 1 ? prev - 1 : prev));
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const traffic = getTrafficMultiplier();

  const statusSteps: DriverStatus[] = [
    "En Route",
    "At Scene",
    "Patient Loaded",
    "At Hospital",
  ];
  const currentIdx = statusSteps.indexOf(assignment.status);

  const advanceStatus = () => {
    const nextIdx = Math.min(currentIdx + 1, statusSteps.length - 1);
    setAssignment({ ...assignment, status: statusSteps[nextIdx] });
  };

  const statusColors: Record<DriverStatus, string> = {
    "En Route": "bg-accent text-accent-foreground",
    "At Scene": "bg-warning text-warning-foreground",
    "Patient Loaded": "bg-emergency text-emergency-foreground",
    "At Hospital": "bg-success text-success-foreground",
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Driver Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent">
            <User className="h-5 w-5 text-accent-foreground" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              {assignment.assignedDriver}
            </p>
            <p className="text-xs text-muted-foreground">
              {assignment.assignedAmbulance}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">On Duty</span>
          <Switch checked={isOnDuty} onCheckedChange={setIsOnDuty} />
        </div>
      </div>

      {/* Active Assignment */}
      <Card className="border-emergency/30 bg-card">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-sm text-card-foreground">
              <AlertCircle className="h-4 w-4 text-emergency animate-pulse" />
              Active Emergency
            </CardTitle>
            <Badge className={statusColors[assignment.status]}>
              {assignment.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {/* Patient Info */}
          <div className="flex flex-col gap-2 rounded-lg bg-secondary p-3">
            <div className="flex items-center gap-2">
              <User className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">
                {assignment.patientName}
              </span>
              <Badge
                variant="outline"
                className="ml-auto border-emergency/40 text-emergency text-[10px]"
              >
                {assignment.emergencyType}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                {assignment.phone}
              </span>
            </div>
          </div>

          {/* Locations */}
          <div className="flex flex-col gap-2">
            <div className="flex items-start gap-2">
              <div className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-emergency/20">
                <MapPin className="h-3 w-3 text-emergency" />
              </div>
              <div>
                <p className="text-[10px] uppercase text-muted-foreground">
                  Pickup
                </p>
                <p className="text-xs text-foreground">{assignment.address}</p>
                <p className="text-[10px] text-muted-foreground">
                  Landmark: {assignment.landmark}
                </p>
              </div>
            </div>
            <div className="ml-2.5 h-4 border-l border-dashed border-muted-foreground/30" />
            <div className="flex items-start gap-2">
              <div className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-success/20">
                <Building2 className="h-3 w-3 text-success" />
              </div>
              <div>
                <p className="text-[10px] uppercase text-muted-foreground">
                  Hospital
                </p>
                <p className="text-xs text-foreground">
                  {assignment.destinationHospital}
                </p>
              </div>
            </div>
          </div>

          {/* ETA Row */}
          <div className="grid grid-cols-3 gap-2">
            <div className="flex flex-col items-center rounded-lg bg-secondary p-2">
              <Clock className="h-4 w-4 text-emergency" />
              <span className="text-lg font-bold text-foreground">{eta}</span>
              <span className="text-[10px] text-muted-foreground">
                min ETA
              </span>
            </div>
            <div className="flex flex-col items-center rounded-lg bg-secondary p-2">
              <Radio className="h-4 w-4 text-accent" />
              <span className="text-xs font-bold text-foreground">
                {traffic.label}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {traffic.multiplier}x
              </span>
            </div>
            <div className="flex flex-col items-center rounded-lg bg-secondary p-2">
              <Navigation className="h-4 w-4 text-success" />
              <span className="text-xs font-bold text-foreground">
                {formatIST(currentTime)}
              </span>
              <span className="text-[10px] text-muted-foreground">IST</span>
            </div>
          </div>

          {/* Status Toggle */}
          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium text-foreground">
              Update Status
            </p>
            <div className="grid grid-cols-4 gap-1">
              {statusSteps.map((step, i) => (
                <button
                  key={step}
                  onClick={() =>
                    setAssignment({ ...assignment, status: step })
                  }
                  className={`rounded-md px-1 py-2 text-[10px] font-medium transition-colors ${
                    assignment.status === step
                      ? statusColors[step]
                      : "bg-secondary text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {step}
                </button>
              ))}
            </div>
          </div>

          {currentIdx < statusSteps.length - 1 && (
            <Button
              className="w-full bg-emergency text-emergency-foreground hover:bg-emergency/90"
              onClick={advanceStatus}
            >
              Advance to {statusSteps[currentIdx + 1]}
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Mock Map */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm text-card-foreground">
            <Navigation className="h-4 w-4 text-accent" />
            Live Navigation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <LiveTrackingMap
            driverName={assignment.assignedDriver}
            vehicleNumber={assignment.assignedAmbulance}
            status={assignment.status}
            initialEtaMinutes={eta}
            destinationHospitalId={
              HOSPITALS.find((h) => h.name === assignment.destinationHospital)?.id ?? "apollo"
            }
          />
        </CardContent>
      </Card>

      {/* Vitals Preview */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm text-card-foreground">
            <Activity className="h-4 w-4 text-emergency" />
            Patient Vitals (Reported)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-2">
            <div className="flex flex-col items-center rounded-lg bg-secondary p-2">
              <span className="text-[10px] text-muted-foreground">HR</span>
              <span className="text-sm font-bold text-emergency">
                {assignment.patientVitals.heartRate}
              </span>
              <span className="text-[10px] text-muted-foreground">bpm</span>
            </div>
            <div className="flex flex-col items-center rounded-lg bg-secondary p-2">
              <span className="text-[10px] text-muted-foreground">BP</span>
              <span className="text-sm font-bold text-foreground">
                {assignment.patientVitals.bp}
              </span>
              <span className="text-[10px] text-muted-foreground">mmHg</span>
            </div>
            <div className="flex flex-col items-center rounded-lg bg-secondary p-2">
              <span className="text-[10px] text-muted-foreground">SpO2</span>
              <span className="text-sm font-bold text-accent">
                {assignment.patientVitals.spo2}%
              </span>
              <span className="text-[10px] text-muted-foreground">sat</span>
            </div>
            <div className="flex flex-col items-center rounded-lg bg-secondary p-2">
              <span className="text-[10px] text-muted-foreground">Temp</span>
              <span className="text-sm font-bold text-foreground">
                {assignment.patientVitals.temperature}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {"\u00B0C"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
