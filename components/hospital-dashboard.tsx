"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Building2,
  Clock,
  Activity,
  BedDouble,
  AlertTriangle,
  Heart,
  Thermometer,
  User,
  Ambulance,
  Plus,
  Minus,
  Stethoscope,
  Bell,
  Volume2,
} from "lucide-react";
import {
  type EmergencyRequest,
  HOSPITALS,
  DRIVER_NAMES,
  AMBULANCE_IDS,
  calculateETA,
  formatIST,
  generateRequestId,
} from "@/lib/emergency-data";

// ---- Types ----
interface BedCategory {
  label: string;
  total: number;
  available: number;
  icon: typeof BedDouble;
}

interface HospitalBeds {
  hospitalId: string;
  categories: Record<string, BedCategory>;
}

interface DoctorOnDuty {
  name: string;
  specialty: string;
  available: boolean;
}

// ---- Mock Data ----
const MOCK_DOCTORS: Record<string, DoctorOnDuty[]> = {
  apollo: [
    { name: "Dr. Srinivas Reddy", specialty: "Cardiologist", available: true },
    { name: "Dr. Anitha Kumari", specialty: "Neurologist", available: true },
    { name: "Dr. Rajesh Gupta", specialty: "Trauma Surgeon", available: false },
    { name: "Dr. Priya Sharma", specialty: "Burns Specialist", available: true },
  ],
  yashoda: [
    { name: "Dr. Mohammed Khan", specialty: "Cardiologist", available: true },
    { name: "Dr. Lakshmi Devi", specialty: "Obstetrician", available: true },
    { name: "Dr. Venkat Rao", specialty: "Orthopedic", available: true },
    { name: "Dr. Suresh Naidu", specialty: "General Surgeon", available: false },
  ],
  kims: [
    { name: "Dr. Arvind Patel", specialty: "Neurologist", available: true },
    { name: "Dr. Fatima Begum", specialty: "Pediatrician", available: false },
    { name: "Dr. Ravi Teja", specialty: "Trauma Surgeon", available: true },
    { name: "Dr. Kavitha Reddy", specialty: "Anesthesiologist", available: true },
  ],
  care: [
    { name: "Dr. Harish Kumar", specialty: "Cardiologist", available: true },
    { name: "Dr. Deepa Rani", specialty: "Obstetrician", available: true },
    { name: "Dr. Anil Babu", specialty: "Burns Specialist", available: true },
    { name: "Dr. Meena Kumari", specialty: "General Surgeon", available: false },
  ],
};

const INITIAL_BEDS: HospitalBeds[] = HOSPITALS.map((h) => ({
  hospitalId: h.id,
  categories: {
    icu: { label: "ICU", total: h.icuBeds, available: h.icuAvailable, icon: Activity },
    emergency: { label: "Emergency", total: 15, available: 4 + Math.floor(Math.random() * 5), icon: AlertTriangle },
    cardiac: { label: "Cardiac", total: 8, available: 2 + Math.floor(Math.random() * 3), icon: Heart },
    general: { label: "General", total: h.totalBeds, available: h.availableBeds, icon: BedDouble },
    burns: { label: "Burns Unit", total: 6, available: 2 + Math.floor(Math.random() * 3), icon: Thermometer },
  },
}));

const MOCK_QUEUE: (EmergencyRequest & { targetHospitalId: string })[] = [
  {
    id: generateRequestId(),
    patientName: "Rajesh Sharma",
    phone: "+91 9988776655",
    address: "Plot 45, HITEC City",
    pinCode: "500081",
    emergencyType: "Cardiac",
    landmark: "Near Cyber Towers",
    timestamp: new Date(Date.now() - 5 * 60000),
    status: "En Route",
    assignedDriver: DRIVER_NAMES[0],
    assignedAmbulance: AMBULANCE_IDS[0],
    destinationHospital: HOSPITALS[0].name,
    etaMinutes: calculateETA(8),
    patientVitals: { heartRate: 112, bp: "150/95", spo2: 93, temperature: 37.5 },
    targetHospitalId: "apollo",
  },
  {
    id: generateRequestId(),
    patientName: "Fatima Begum",
    phone: "+91 8877665544",
    address: "3-6-282, Himayatnagar",
    pinCode: "500029",
    emergencyType: "Stroke",
    landmark: "Near Liberty Crossroads",
    timestamp: new Date(Date.now() - 12 * 60000),
    status: "Patient Loaded",
    assignedDriver: DRIVER_NAMES[1],
    assignedAmbulance: AMBULANCE_IDS[1],
    destinationHospital: HOSPITALS[1].name,
    etaMinutes: calculateETA(5),
    patientVitals: { heartRate: 88, bp: "180/110", spo2: 96, temperature: 36.8 },
    targetHospitalId: "yashoda",
  },
  {
    id: generateRequestId(),
    patientName: "Venkat Reddy",
    phone: "+91 7766554433",
    address: "1-8-702, Begumpet",
    pinCode: "500016",
    emergencyType: "Accident",
    landmark: "Near Begumpet Airport",
    timestamp: new Date(Date.now() - 3 * 60000),
    status: "En Route",
    assignedDriver: DRIVER_NAMES[2],
    assignedAmbulance: AMBULANCE_IDS[2],
    destinationHospital: HOSPITALS[2].name,
    etaMinutes: calculateETA(15),
    patientVitals: { heartRate: 130, bp: "100/65", spo2: 89, temperature: 36.2 },
    targetHospitalId: "kims",
  },
  {
    id: generateRequestId(),
    patientName: "Priya Kumari",
    phone: "+91 6655443322",
    address: "8-2-120, Banjara Hills Road No. 12",
    pinCode: "500034",
    emergencyType: "Maternity",
    landmark: "Near GVK One Mall",
    timestamp: new Date(Date.now() - 8 * 60000),
    status: "Patient Loaded",
    assignedDriver: DRIVER_NAMES[3],
    assignedAmbulance: AMBULANCE_IDS[3],
    destinationHospital: HOSPITALS[3].name,
    etaMinutes: calculateETA(6),
    patientVitals: { heartRate: 95, bp: "130/85", spo2: 97, temperature: 37.0 },
    targetHospitalId: "care",
  },
  {
    id: generateRequestId(),
    patientName: "Suresh Naidu",
    phone: "+91 9012345678",
    address: "5-9-22, Ameerpet",
    pinCode: "500038",
    emergencyType: "Fire Burn",
    landmark: "Near Metro Station",
    timestamp: new Date(Date.now() - 2 * 60000),
    status: "En Route",
    assignedDriver: DRIVER_NAMES[4],
    assignedAmbulance: AMBULANCE_IDS[4],
    destinationHospital: HOSPITALS[0].name,
    etaMinutes: calculateETA(18),
    patientVitals: { heartRate: 118, bp: "125/80", spo2: 91, temperature: 38.2 },
    targetHospitalId: "apollo",
  },
];

// ---- Sub Components ----

function ETACountdown({ initialMinutes }: { initialMinutes: number }) {
  const [seconds, setSeconds] = useState(initialMinutes * 60);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <span className="font-mono text-lg font-bold text-emergency tabular-nums">
      {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
    </span>
  );
}

function VitalBadge({ label, value, unit, isAlert }: { label: string; value: string | number; unit: string; isAlert?: boolean }) {
  return (
    <div className={`flex flex-col items-center rounded px-2 py-1.5 ${isAlert ? "bg-emergency/10" : "bg-secondary"}`}>
      <span className="text-[9px] uppercase text-muted-foreground">{label}</span>
      <span className={`text-xs font-bold ${isAlert ? "text-emergency" : "text-foreground"}`}>{value}</span>
      <span className="text-[9px] text-muted-foreground">{unit}</span>
    </div>
  );
}

function PreArrivalAlert({ etaMinutes, patientName }: { etaMinutes: number; patientName: string }) {
  const [seconds, setSeconds] = useState(etaMinutes * 60);
  const [alertActive, setAlertActive] = useState(false);
  const alertTriggered = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((prev) => {
        const next = prev > 0 ? prev - 1 : 0;
        if (next <= 300 && next > 0 && !alertTriggered.current) {
          alertTriggered.current = true;
          setAlertActive(true);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!alertActive) return null;

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <div className="flex items-center gap-3 rounded-lg border border-emergency/50 bg-emergency/10 p-3 animate-pulse-emergency">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emergency">
        <Bell className="h-5 w-5 text-emergency-foreground" />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <p className="text-xs font-bold text-emergency">PRE-ARRIVAL ALERT</p>
          <Volume2 className="h-3.5 w-3.5 text-emergency animate-pulse" />
        </div>
        <p className="text-[11px] text-foreground">
          <span className="font-semibold">{patientName}</span> arriving in{" "}
          <span className="font-mono font-bold text-emergency">
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </span>
        </p>
      </div>
    </div>
  );
}

// ---- Bed Counter Card ----
function BedCounterCard({
  hospitalId,
  beds,
  onUpdate,
}: {
  hospitalId: string;
  beds: Record<string, BedCategory>;
  onUpdate: (hospitalId: string, category: string, delta: number) => void;
}) {
  const hospital = HOSPITALS.find((h) => h.id === hospitalId);
  if (!hospital) return null;

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm text-card-foreground">
          <Building2 className="h-4 w-4 text-accent" />
          {hospital.area}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {Object.entries(beds).map(([key, cat]) => {
          const Icon = cat.icon;
          const isLow = cat.available <= 2;
          return (
            <div key={key} className="flex items-center justify-between rounded-lg bg-secondary px-3 py-2">
              <div className="flex items-center gap-2">
                <Icon className={`h-3.5 w-3.5 ${isLow ? "text-emergency" : "text-muted-foreground"}`} />
                <span className="text-xs font-medium text-foreground">{cat.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-muted-foreground hover:text-foreground hover:bg-muted"
                  onClick={() => onUpdate(hospitalId, key, -1)}
                  disabled={cat.available <= 0}
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <span className={`w-8 text-center font-mono text-sm font-bold ${isLow ? "text-emergency" : "text-success"}`}>
                  {cat.available}
                </span>
                <span className="text-[10px] text-muted-foreground">/{cat.total}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-muted-foreground hover:text-foreground hover:bg-muted"
                  onClick={() => onUpdate(hospitalId, key, 1)}
                  disabled={cat.available >= cat.total}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

// ---- Doctor On Duty ----
function DoctorOnDutySection({ hospitalId }: { hospitalId: string }) {
  const doctors = MOCK_DOCTORS[hospitalId] || [];
  if (doctors.length === 0) return null;

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm text-card-foreground">
          <Stethoscope className="h-4 w-4 text-accent" />
          Doctors On Duty
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {doctors.map((doc) => (
          <div key={doc.name} className="flex items-center justify-between rounded-lg bg-secondary px-3 py-2">
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${doc.available ? "bg-success" : "bg-muted-foreground"}`} />
              <div>
                <p className="text-xs font-medium text-foreground">{doc.name}</p>
                <p className="text-[10px] text-muted-foreground">{doc.specialty}</p>
              </div>
            </div>
            <Badge
              variant="outline"
              className={doc.available ? "border-success/40 text-success text-[10px]" : "border-border text-muted-foreground text-[10px]"}
            >
              {doc.available ? "Available" : "In Surgery"}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ---- Main Hospital Dashboard ----
export function HospitalDashboard() {
  const [selectedHospital, setSelectedHospital] = useState("all");
  const [bedData, setBedData] = useState<HospitalBeds[]>(INITIAL_BEDS);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const updateBed = (hospitalId: string, category: string, delta: number) => {
    setBedData((prev) =>
      prev.map((h) => {
        if (h.hospitalId !== hospitalId) return h;
        const cat = h.categories[category];
        if (!cat) return h;
        const newAvail = Math.max(0, Math.min(cat.total, cat.available + delta));
        return {
          ...h,
          categories: {
            ...h.categories,
            [category]: { ...cat, available: newAvail },
          },
        };
      })
    );
  };

  const filteredQueue =
    selectedHospital === "all"
      ? MOCK_QUEUE
      : MOCK_QUEUE.filter((q) => q.targetHospitalId === selectedHospital);

  const emergencyTypeColors: Record<string, string> = {
    Cardiac: "border-emergency/50 bg-emergency/10 text-emergency",
    Accident: "border-warning/50 bg-warning/10 text-warning-foreground",
    Stroke: "border-accent/50 bg-accent/10 text-accent",
    "Fire Burn": "border-destructive/50 bg-destructive/10 text-destructive",
    Maternity: "border-success/50 bg-success/10 text-success",
    Other: "border-border bg-secondary text-muted-foreground",
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Time & Stats Bar */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Hospital Command Center</p>
          <p className="text-sm font-semibold text-foreground">{formatIST(currentTime)} IST</p>
        </div>
        <Badge variant="outline" className="border-emergency/50 bg-emergency/10 text-emergency">
          <AlertTriangle className="mr-1 h-3 w-3" />
          {filteredQueue.length} Incoming
        </Badge>
      </div>

      {/* Pre-Arrival Alerts */}
      {filteredQueue
        .filter((p) => p.etaMinutes <= 7)
        .map((p) => (
          <PreArrivalAlert key={p.id} etaMinutes={p.etaMinutes} patientName={p.patientName} />
        ))}

      {/* Hospital Filter */}
      <ScrollArea className="w-full">
        <div className="flex gap-2 pb-2">
          <button
            onClick={() => setSelectedHospital("all")}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedHospital === "all"
                ? "bg-accent text-accent-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            All Hospitals
          </button>
          {HOSPITALS.map((h) => (
            <button
              key={h.id}
              onClick={() => setSelectedHospital(h.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedHospital === h.id
                  ? "bg-accent text-accent-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {h.area}
            </button>
          ))}
        </div>
      </ScrollArea>

      {/* Bed Availability Counters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {bedData
          .filter((h) => selectedHospital === "all" || h.hospitalId === selectedHospital)
          .map((hospital) => (
            <BedCounterCard
              key={hospital.hospitalId}
              hospitalId={hospital.hospitalId}
              beds={hospital.categories}
              onUpdate={updateBed}
            />
          ))}
      </div>

      {/* Doctor On Duty */}
      {selectedHospital !== "all" && (
        <>
          <Separator className="bg-border" />
          <DoctorOnDutySection hospitalId={selectedHospital} />
        </>
      )}

      {/* Patient Queue */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm text-card-foreground">
            <Ambulance className="h-4 w-4 text-emergency" />
            Incoming Patient Queue
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {filteredQueue.length === 0 && (
            <p className="text-center text-xs text-muted-foreground py-4">
              No incoming patients for selected hospital
            </p>
          )}
          {filteredQueue.map((patient) => (
            <div key={patient.id} className="flex flex-col gap-2 rounded-lg border border-border bg-secondary p-3">
              {/* Patient header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-sm font-semibold text-foreground">{patient.patientName}</span>
                </div>
                <Badge variant="outline" className={emergencyTypeColors[patient.emergencyType] || ""}>
                  {patient.emergencyType}
                </Badge>
              </div>

              {/* ETA & Status */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-emergency" />
                  <ETACountdown initialMinutes={patient.etaMinutes} />
                </div>
                <Badge
                  variant="outline"
                  className={
                    patient.status === "En Route"
                      ? "border-accent/50 bg-accent/10 text-accent"
                      : "border-warning/50 bg-warning/10 text-warning-foreground"
                  }
                >
                  {patient.status}
                </Badge>
              </div>

              {/* Vitals */}
              <div className="grid grid-cols-4 gap-1.5">
                <VitalBadge label="HR" value={patient.patientVitals.heartRate} unit="bpm" isAlert={patient.patientVitals.heartRate > 110} />
                <VitalBadge label="BP" value={patient.patientVitals.bp} unit="mmHg" isAlert={parseInt(patient.patientVitals.bp) > 140} />
                <VitalBadge label="SpO2" value={`${patient.patientVitals.spo2}%`} unit="sat" isAlert={patient.patientVitals.spo2 < 92} />
                <VitalBadge label="Temp" value={patient.patientVitals.temperature} unit={"\u00B0C"} isAlert={patient.patientVitals.temperature > 38} />
              </div>

              {/* Driver & Ambulance */}
              <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                <span>{patient.assignedDriver} &bull; {patient.assignedAmbulance}</span>
                <span>{patient.destinationHospital.split(" ")[0]}</span>
              </div>

              {/* Alerts */}
              {(patient.patientVitals.spo2 < 92 || patient.patientVitals.heartRate > 120) && (
                <div className="flex items-center gap-1.5 rounded bg-emergency/10 px-2 py-1">
                  <AlertTriangle className="h-3 w-3 text-emergency animate-pulse" />
                  <span className="text-[10px] font-medium text-emergency">
                    {patient.patientVitals.spo2 < 92 ? "Critical: Low oxygen saturation" : "Alert: Elevated heart rate"}
                  </span>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
