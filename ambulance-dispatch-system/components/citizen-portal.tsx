"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import {
  Phone,
  MapPin,
  AlertTriangle,
  Clock,
  User,
  Heart,
  CheckCircle2,
  Siren,
  Zap,
  Share2,
  Droplets,
  FileText,
  History,
  ShieldCheck,
  Locate,
} from "lucide-react";
import {
  type EmergencyType,
  type EmergencyRequest,
  type DriverStatus,
  EMERGENCY_TYPES,
  HOSPITALS,
  DRIVER_NAMES,
  AMBULANCE_IDS,
  validatePhone,
  validatePinCode,
  calculateETA,
  generateRequestId,
  formatIST,
  getTrafficMultiplier,
} from "@/lib/emergency-data";
import { LiveTrackingMap } from "@/components/live-tracking-map";

// ---- Medical Profile Types ----
interface MedicalProfile {
  bloodGroup: string;
  allergies: string;
  conditions: string;
}

interface PastEmergency {
  id: string;
  type: EmergencyType;
  date: Date;
  hospital: string;
  status: string;
}

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

// ---- Emergency Banner ----
function EmergencyBanner() {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-emergency/30 bg-emergency/10 p-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emergency">
        <Phone className="h-5 w-5 text-emergency-foreground" />
      </div>
      <div>
        <p className="text-sm font-semibold text-emergency">
          108 National Ambulance Service
        </p>
        <p className="text-xs text-muted-foreground">
          Govt. of Telangana Emergency Medical Services (GVK EMRI)
        </p>
      </div>
    </div>
  );
}

// ---- OTP Verification Dialog ----
function OTPDialog({
  open,
  onClose,
  phone,
  onVerified,
}: {
  open: boolean;
  onClose: () => void;
  phone: string;
  onVerified: () => void;
}) {
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [timer, setTimer] = useState(30);
  const [error, setError] = useState("");
  const MOCK_OTP = "123456";

  useEffect(() => {
    if (sent && timer > 0) {
      const t = setTimeout(() => setTimer((p) => p - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [sent, timer]);

  const sendOTP = () => {
    setSent(true);
    setTimer(30);
    setError("");
  };

  const verifyOTP = () => {
    if (otp === MOCK_OTP) {
      onVerified();
      onClose();
    } else {
      setError("Invalid OTP. Use 123456 for demo.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-card border-border max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <ShieldCheck className="h-5 w-5 text-accent" />
            Verify Phone Number
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <p className="text-xs text-muted-foreground">
            OTP will be sent to <span className="font-semibold text-foreground">+91 {phone}</span>
          </p>
          {!sent ? (
            <Button onClick={sendOTP} className="bg-accent text-accent-foreground hover:bg-accent/90">
              Send OTP
            </Button>
          ) : (
            <>
              <div className="flex flex-col items-center gap-3">
                <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
                <p className="text-[10px] text-muted-foreground">
                  Demo OTP: <span className="font-mono font-bold text-foreground">123456</span>
                </p>
              </div>
              {error && <p className="text-xs text-destructive text-center">{error}</p>}
              <Button onClick={verifyOTP} className="bg-emergency text-emergency-foreground hover:bg-emergency/90">
                Verify OTP
              </Button>
              <p className="text-center text-[10px] text-muted-foreground">
                {timer > 0 ? `Resend in ${timer}s` : (
                  <button onClick={sendOTP} className="text-accent underline">Resend OTP</button>
                )}
              </p>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ---- Medical Profile Section ----
function MedicalProfileSection({
  profile,
  setProfile,
}: {
  profile: MedicalProfile;
  setProfile: (p: MedicalProfile) => void;
}) {
  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm text-card-foreground">
          <FileText className="h-4 w-4 text-accent" />
          Medical Profile
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-foreground">
            <Droplets className="mr-1 inline h-3 w-3" />
            Blood Group
          </Label>
          <Select value={profile.bloodGroup} onValueChange={(v) => setProfile({ ...profile, bloodGroup: v })}>
            <SelectTrigger className="border-border bg-input text-foreground">
              <SelectValue placeholder="Select blood group" />
            </SelectTrigger>
            <SelectContent>
              {BLOOD_GROUPS.map((bg) => (
                <SelectItem key={bg} value={bg}>{bg}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-foreground">Allergies</Label>
          <Textarea
            placeholder="e.g. Penicillin, Dust, Peanuts"
            value={profile.allergies}
            onChange={(e) => setProfile({ ...profile, allergies: e.target.value })}
            className="min-h-16 border-border bg-input text-foreground placeholder:text-muted-foreground resize-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-foreground">Existing Medical Conditions</Label>
          <Textarea
            placeholder="e.g. Diabetes Type 2, Hypertension, Asthma"
            value={profile.conditions}
            onChange={(e) => setProfile({ ...profile, conditions: e.target.value })}
            className="min-h-16 border-border bg-input text-foreground placeholder:text-muted-foreground resize-none"
          />
        </div>
      </CardContent>
    </Card>
  );
}

// ---- Past Emergency History ----
function EmergencyHistory({ history }: { history: PastEmergency[] }) {
  if (history.length === 0) {
    return (
      <Card className="border-border bg-card">
        <CardContent className="flex flex-col items-center gap-2 py-6">
          <History className="h-8 w-8 text-muted-foreground/50" />
          <p className="text-xs text-muted-foreground">No past emergency requests</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm text-card-foreground">
          <History className="h-4 w-4 text-accent" />
          Past Emergency History
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {history.map((item) => (
          <div key={item.id} className="flex items-center justify-between rounded-lg bg-secondary p-3">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="border-emergency/40 text-emergency text-[10px]">
                {item.type}
              </Badge>
              <div>
                <p className="text-xs font-medium text-foreground">{item.hospital}</p>
                <p className="text-[10px] text-muted-foreground">
                  {item.date.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })} at{" "}
                  {formatIST(item.date)}
                </p>
              </div>
            </div>
            <Badge variant="outline" className="border-success/40 text-success text-[10px]">
              {item.status}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ---- Tracking Screen ----
interface TrackingScreenProps {
  request: EmergencyRequest;
  onReset: () => void;
  addToHistory: (entry: PastEmergency) => void;
}

function TrackingScreen({ request, onReset, addToHistory }: TrackingScreenProps) {
  const [eta, setEta] = useState(request.etaMinutes);
  const [currentStatus, setCurrentStatus] = useState<DriverStatus>(request.status);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [shareToast, setShareToast] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
      setEta((prev) => (prev <= 1 ? prev : prev - 1));
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const statusFlow: DriverStatus[] = ["En Route", "At Scene", "Patient Loaded", "At Hospital"];
    let idx = 0;
    const interval = setInterval(() => {
      idx = Math.min(idx + 1, statusFlow.length - 1);
      setCurrentStatus(statusFlow[idx]);
      if (idx === statusFlow.length - 1) {
        addToHistory({
          id: request.id,
          type: request.emergencyType,
          date: new Date(),
          hospital: request.destinationHospital,
          status: "Completed",
        });
      }
    }, 20000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const traffic = getTrafficMultiplier();
  const statusSteps: DriverStatus[] = ["En Route", "At Scene", "Patient Loaded", "At Hospital"];
  const currentIdx = statusSteps.indexOf(currentStatus);

  const handleShare = () => {
    const shareUrl = `https://ambulance-track.hyd.gov.in/live/${request.id}`;
    const msg = `Track my ambulance LIVE: ${request.assignedDriver} (${request.assignedAmbulance}) | ETA: ${eta} min\n${shareUrl}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({ title: "Live Ambulance Tracking", text: msg, url: shareUrl }).catch(() => {});
    } else {
      const waUrl = `https://wa.me/?text=${encodeURIComponent(msg)}`;
      window.open(waUrl, "_blank");
    }
    setShareToast(true);
    setTimeout(() => setShareToast(false), 3000);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-foreground">Ambulance Dispatched</h3>
          <p className="text-xs text-muted-foreground">Request ID: {request.id}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="border-accent/50 text-accent hover:bg-accent/10 gap-1.5"
            onClick={handleShare}
          >
            <Share2 className="h-3.5 w-3.5" />
            Share Live
          </Button>
          <Badge variant="outline" className="border-success/50 bg-success/10 text-success">
            <CheckCircle2 className="mr-1 h-3 w-3" />
            Confirmed
          </Badge>
        </div>
      </div>

      {shareToast && (
        <div className="flex items-center gap-2 rounded-lg bg-success/10 border border-success/30 px-3 py-2">
          <CheckCircle2 className="h-4 w-4 text-success" />
          <p className="text-xs text-success font-medium">Tracking link ready to share on WhatsApp</p>
        </div>
      )}

      <LiveTrackingMap
        driverName={request.assignedDriver}
        vehicleNumber="TS 09 AA 1234"
        status={currentStatus}
        initialEtaMinutes={request.etaMinutes}
        destinationHospitalId={
          HOSPITALS.find((h) => h.name === request.destinationHospital)?.id ?? "apollo"
        }
      />

      <div className="grid grid-cols-2 gap-3">
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-1 p-4">
            <Clock className="h-5 w-5 text-emergency" />
            <span className="text-2xl font-bold text-foreground">{eta}</span>
            <span className="text-xs text-muted-foreground">min ETA (IST)</span>
            <span className="text-[10px] text-muted-foreground">{formatIST(currentTime)}</span>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-1 p-4">
            <Siren className="h-5 w-5 text-accent" />
            <span className="text-sm font-bold text-foreground">{traffic.label}</span>
            <span className="text-xs text-muted-foreground">{traffic.multiplier}x multiplier</span>
            <span className="text-[10px] text-muted-foreground">Live traffic</span>
          </CardContent>
        </Card>
      </div>

      {/* Status progress */}
      <Card className="border-border bg-card">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            {statusSteps.map((step, i) => (
              <div key={step} className="flex flex-col items-center gap-1">
                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                  i <= currentIdx ? "bg-emergency text-emergency-foreground" : "bg-secondary text-muted-foreground"
                }`}>
                  {i + 1}
                </div>
                <span className={`text-[10px] text-center max-w-16 leading-tight ${
                  i <= currentIdx ? "text-foreground font-medium" : "text-muted-foreground"
                }`}>
                  {step}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 h-1 rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-emergency transition-all duration-1000"
              style={{ width: `${((currentIdx + 1) / statusSteps.length) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Driver card */}
      <Card className="border-border bg-card">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent">
              <User className="h-5 w-5 text-accent-foreground" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">{request.assignedDriver}</p>
              <p className="text-xs text-muted-foreground">{request.assignedAmbulance}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Destination</p>
              <p className="text-xs font-medium text-foreground">{request.destinationHospital}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <EmergencyBanner />

      <Button
        variant="outline"
        className="w-full border-border text-muted-foreground hover:text-foreground"
        onClick={onReset}
      >
        New Request
      </Button>
    </div>
  );
}

// ---- Main Citizen Portal ----
export function CitizenPortal() {
  const [activeView, setActiveView] = useState<"form" | "tracking" | "profile" | "history">("form");
  const [submitted, setSubmitted] = useState(false);
  const [request, setRequest] = useState<EmergencyRequest | null>(null);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [showOTP, setShowOTP] = useState(false);
  const [locating, setLocating] = useState(false);
  const [medProfile, setMedProfile] = useState<MedicalProfile>({
    bloodGroup: "",
    allergies: "",
    conditions: "",
  });
  const [pastHistory, setPastHistory] = useState<PastEmergency[]>([
    {
      id: "HYD-DEMO-001",
      type: "Cardiac",
      date: new Date(Date.now() - 7 * 24 * 3600000),
      hospital: "Apollo Hospitals Jubilee Hills",
      status: "Completed",
    },
    {
      id: "HYD-DEMO-002",
      type: "Accident",
      date: new Date(Date.now() - 30 * 24 * 3600000),
      hospital: "KIMS Hospital Secunderabad",
      status: "Completed",
    },
  ]);
  const [formData, setFormData] = useState({
    patientName: "",
    phone: "",
    address: "",
    pinCode: "",
    emergencyType: "" as EmergencyType | "",
    landmark: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const addToHistory = useCallback((entry: PastEmergency) => {
    setPastHistory((prev) => [entry, ...prev]);
  }, []);

  const validate = useCallback(() => {
    const errs: Record<string, string> = {};
    if (!formData.patientName.trim()) errs.patientName = "Required";
    if (!validatePhone(formData.phone)) errs.phone = "Valid Indian phone (+91) required";
    if (!phoneVerified) errs.phone = "Verify your phone number first";
    if (!formData.address.trim()) errs.address = "Required";
    if (!validatePinCode(formData.pinCode)) errs.pinCode = "Hyderabad PIN (500001-500096)";
    if (!formData.emergencyType) errs.emergencyType = "Select emergency type";
    if (!formData.landmark.trim()) errs.landmark = "Required";
    return errs;
  }, [formData, phoneVerified]);

  const dispatchAmbulance = useCallback(
    (overrideData?: Partial<typeof formData>) => {
      const data = { ...formData, ...overrideData };
      const driverIdx = Math.floor(Math.random() * DRIVER_NAMES.length);
      const hospitalIdx = Math.floor(Math.random() * HOSPITALS.length);
      const baseEta = 5 + Math.floor(Math.random() * 15);

      const newRequest: EmergencyRequest = {
        id: generateRequestId(),
        patientName: data.patientName || "SOS Emergency",
        phone: data.phone || "Auto-detected",
        address: data.address || "GPS Location Detected",
        pinCode: data.pinCode || "500001",
        emergencyType: (data.emergencyType as EmergencyType) || "Other",
        landmark: data.landmark || "GPS Coordinates",
        timestamp: new Date(),
        status: "En Route",
        assignedDriver: DRIVER_NAMES[driverIdx],
        assignedAmbulance: AMBULANCE_IDS[driverIdx],
        destinationHospital: HOSPITALS[hospitalIdx].name,
        etaMinutes: calculateETA(baseEta),
        patientVitals: {
          heartRate: 70 + Math.floor(Math.random() * 40),
          bp: `${110 + Math.floor(Math.random() * 30)}/${70 + Math.floor(Math.random() * 20)}`,
          spo2: 92 + Math.floor(Math.random() * 7),
          temperature: +(36.0 + Math.random() * 2.5).toFixed(1),
        },
      };

      setRequest(newRequest);
      setSubmitted(true);
      setActiveView("tracking");
    },
    [formData]
  );

  const handleSubmit = () => {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    dispatchAmbulance();
  };

  const handleSOS = () => {
    setLocating(true);
    // Simulate geolocation detection
    setTimeout(() => {
      setLocating(false);
      dispatchAmbulance({
        patientName: "SOS Emergency",
        phone: "Auto-detected",
        address: "Auto-detected via GPS (17.385, 78.487)",
        pinCode: "500032",
        emergencyType: "Other",
        landmark: "GPS Location",
      });
    }, 1500);
  };

  if (submitted && request && activeView === "tracking") {
    return (
      <TrackingScreen
        request={request}
        addToHistory={addToHistory}
        onReset={() => {
          setSubmitted(false);
          setRequest(null);
          setActiveView("form");
          setPhoneVerified(false);
          setFormData({
            patientName: "",
            phone: "",
            address: "",
            pinCode: "",
            emergencyType: "",
            landmark: "",
          });
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* SOS Panic Button */}
      <button
        onClick={handleSOS}
        disabled={locating}
        className="group relative overflow-hidden rounded-xl border-2 border-emergency bg-emergency/10 p-5 transition-all hover:bg-emergency/20 active:scale-[0.98] disabled:opacity-70"
      >
        <div className="absolute inset-0 bg-emergency/5 group-hover:bg-emergency/10 transition-colors" />
        <div className="relative flex items-center justify-center gap-3">
          {locating ? (
            <>
              <Locate className="h-8 w-8 text-emergency animate-pulse" />
              <div className="flex flex-col items-start">
                <span className="text-lg font-black text-emergency">DETECTING LOCATION...</span>
                <span className="text-xs text-muted-foreground">Please wait while GPS locks</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emergency animate-pulse-emergency shadow-lg shadow-emergency/40">
                <Zap className="h-7 w-7 text-emergency-foreground" />
              </div>
              <div className="flex flex-col items-start">
                <span className="text-lg font-black text-emergency">SOS EMERGENCY</span>
                <span className="text-xs text-muted-foreground">
                  One tap - auto-detects location and dispatches nearest ambulance
                </span>
              </div>
            </>
          )}
        </div>
      </button>

      {/* View Switcher */}
      <div className="flex gap-2">
        {[
          { key: "form", label: "Request", icon: Siren },
          { key: "profile", label: "Medical", icon: FileText },
          { key: "history", label: "History", icon: History },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveView(tab.key as typeof activeView)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
              activeView === tab.key
                ? "bg-emergency text-emergency-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* --- Form View --- */}
      {activeView === "form" && (
        <>
          <EmergencyBanner />

          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base text-card-foreground">
                <AlertTriangle className="h-4 w-4 text-emergency" />
                Request Ambulance
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {/* Patient Name */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="patientName" className="text-xs text-foreground">Patient Name</Label>
                <Input
                  id="patientName"
                  placeholder="Full name of patient"
                  value={formData.patientName}
                  onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                  className="border-border bg-input text-foreground placeholder:text-muted-foreground"
                />
                {errors.patientName && <p className="text-xs text-destructive">{errors.patientName}</p>}
              </div>

              {/* Phone + OTP */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="phone" className="text-xs text-foreground">Phone Number (+91)</Label>
                <div className="flex items-center gap-2">
                  <span className="flex h-9 items-center rounded-md border border-border bg-secondary px-3 text-xs text-muted-foreground">
                    +91
                  </span>
                  <Input
                    id="phone"
                    placeholder="9876543210"
                    value={formData.phone}
                    onChange={(e) => {
                      setFormData({ ...formData, phone: e.target.value });
                      setPhoneVerified(false);
                    }}
                    className="flex-1 border-border bg-input text-foreground placeholder:text-muted-foreground"
                  />
                  {phoneVerified ? (
                    <Badge variant="outline" className="border-success/50 text-success shrink-0">
                      <CheckCircle2 className="mr-1 h-3 w-3" />
                      Verified
                    </Badge>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      className="shrink-0 border-accent/50 text-accent hover:bg-accent/10"
                      onClick={() => {
                        if (validatePhone(formData.phone)) {
                          setShowOTP(true);
                        } else {
                          setErrors({ ...errors, phone: "Enter valid phone first" });
                        }
                      }}
                    >
                      Verify
                    </Button>
                  )}
                </div>
                {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
              </div>

              <OTPDialog
                open={showOTP}
                onClose={() => setShowOTP(false)}
                phone={formData.phone}
                onVerified={() => setPhoneVerified(true)}
              />

              {/* Address */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="address" className="text-xs text-foreground">
                  <MapPin className="mr-1 inline h-3 w-3" />
                  Pickup Address
                </Label>
                <Input
                  id="address"
                  placeholder="House/Building, Street, Area"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="border-border bg-input text-foreground placeholder:text-muted-foreground"
                />
                {errors.address && <p className="text-xs text-destructive">{errors.address}</p>}
              </div>

              {/* PIN Code */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pinCode" className="text-xs text-foreground">Hyderabad PIN Code</Label>
                <Input
                  id="pinCode"
                  placeholder="500001 - 500096"
                  maxLength={6}
                  value={formData.pinCode}
                  onChange={(e) => setFormData({ ...formData, pinCode: e.target.value.replace(/\D/g, "") })}
                  className="border-border bg-input text-foreground placeholder:text-muted-foreground"
                />
                {errors.pinCode && <p className="text-xs text-destructive">{errors.pinCode}</p>}
              </div>

              {/* Emergency Type */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-foreground">Emergency Type</Label>
                <Select
                  value={formData.emergencyType}
                  onValueChange={(val) => setFormData({ ...formData, emergencyType: val as EmergencyType })}
                >
                  <SelectTrigger className="border-border bg-input text-foreground">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {EMERGENCY_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.emergencyType && <p className="text-xs text-destructive">{errors.emergencyType}</p>}
              </div>

              {/* Landmark */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="landmark" className="text-xs text-foreground">Nearest Landmark</Label>
                <Input
                  id="landmark"
                  placeholder="e.g. Near Charminar, Beside HITEC City Metro"
                  value={formData.landmark}
                  onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                  className="border-border bg-input text-foreground placeholder:text-muted-foreground"
                />
                {errors.landmark && <p className="text-xs text-destructive">{errors.landmark}</p>}
              </div>

              <Separator className="bg-border" />

              <Button
                className="w-full bg-emergency text-emergency-foreground hover:bg-emergency/90"
                onClick={handleSubmit}
              >
                <Siren className="mr-2 h-4 w-4" />
                Dispatch Ambulance
              </Button>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardContent className="flex items-center gap-3 p-4">
              <Heart className="h-5 w-5 text-emergency animate-pulse" />
              <div>
                <p className="text-xs font-medium text-foreground">Emergency Helpline Numbers</p>
                <p className="text-xs text-muted-foreground">
                  {"108 (Ambulance) \u2022 100 (Police) \u2022 101 (Fire)"}
                </p>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* --- Medical Profile View --- */}
      {activeView === "profile" && (
        <MedicalProfileSection profile={medProfile} setProfile={setMedProfile} />
      )}

      {/* --- History View --- */}
      {activeView === "history" && <EmergencyHistory history={pastHistory} />}
    </div>
  );
}
