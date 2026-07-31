export type EmergencyType =
  | "Cardiac"
  | "Accident"
  | "Stroke"
  | "Fire Burn"
  | "Maternity"
  | "Other";

export type DriverStatus =
  | "En Route"
  | "At Scene"
  | "Patient Loaded"
  | "At Hospital";

export interface EmergencyRequest {
  id: string;
  patientName: string;
  phone: string;
  address: string;
  pinCode: string;
  emergencyType: EmergencyType;
  landmark: string;
  timestamp: Date;
  status: DriverStatus;
  assignedDriver: string;
  assignedAmbulance: string;
  destinationHospital: string;
  etaMinutes: number;
  patientVitals: {
    heartRate: number;
    bp: string;
    spo2: number;
    temperature: number;
  };
}

export const EMERGENCY_TYPES: EmergencyType[] = [
  "Cardiac",
  "Accident",
  "Stroke",
  "Fire Burn",
  "Maternity",
  "Other",
];

export const HOSPITALS = [
  {
    id: "apollo",
    name: "Apollo Hospitals Jubilee Hills",
    area: "Jubilee Hills",
    lat: 17.4156,
    lng: 78.4075,
    totalBeds: 120,
    availableBeds: 18,
    icuBeds: 8,
    icuAvailable: 2,
  },
  {
    id: "yashoda",
    name: "Yashoda Hospital Secunderabad",
    area: "Secunderabad",
    lat: 17.4399,
    lng: 78.4983,
    totalBeds: 95,
    availableBeds: 12,
    icuBeds: 6,
    icuAvailable: 1,
  },
  {
    id: "kims",
    name: "KIMS Hospital Secunderabad",
    area: "Secunderabad",
    lat: 17.4474,
    lng: 78.4982,
    totalBeds: 80,
    availableBeds: 22,
    icuBeds: 5,
    icuAvailable: 3,
  },
  {
    id: "care",
    name: "Care Hospitals Banjara Hills",
    area: "Banjara Hills",
    lat: 17.4156,
    lng: 78.4347,
    totalBeds: 110,
    availableBeds: 15,
    icuBeds: 7,
    icuAvailable: 2,
  },
];

export const DRIVER_NAMES = [
  "Ravi Kumar",
  "Sanjay Reddy",
  "Mohammed Irfan",
  "Venkat Rao",
  "Suresh Babu",
];

export const AMBULANCE_IDS = [
  "TS-09-AB-1081",
  "TS-09-AB-1082",
  "TS-09-AB-1083",
  "TS-09-AB-1084",
  "TS-09-AB-1085",
];

export const HYDERABAD_LANDMARKS = [
  "Charminar",
  "HITEC City",
  "Gachibowli",
  "LB Nagar",
  "Secunderabad Railway Station",
  "Begumpet",
  "Ameerpet",
  "Kukatpally",
  "Dilsukhnagar",
  "Madhapur",
];

export function getTrafficMultiplier(): { multiplier: number; label: string } {
  const now = new Date();
  const hours = now.getHours();
  const isPeakHour =
    (hours >= 8 && hours <= 11) || (hours >= 17 && hours <= 21);
  return isPeakHour
    ? { multiplier: 1.8, label: "Peak Traffic" }
    : { multiplier: 1.2, label: "Off-Peak" };
}

export function calculateETA(baseMinutes: number): number {
  const { multiplier } = getTrafficMultiplier();
  return Math.round(baseMinutes * multiplier);
}

export function generateRequestId(): string {
  return `HYD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
}

export function formatIST(date: Date): string {
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

export function validatePhone(phone: string): boolean {
  const cleaned = phone.replace(/\s/g, "");
  return /^(\+91)?[6-9]\d{9}$/.test(cleaned);
}

export function validatePinCode(pin: string): boolean {
  const num = parseInt(pin, 10);
  return num >= 500001 && num <= 500096;
}
