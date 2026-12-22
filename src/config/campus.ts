export interface HostelConfig {
  id: string;
  name: string;
  shortName: string;
  dropZone: DropZoneId;
  gender: "boys" | "girls" | "coed";
  curfewHour?: string; // HH:mm 24h, e.g. "21:30"
  distanceToGateMeters: number;
}

export type DropZoneId = "main_gate" | "block_b_gate" | "girls_hostel_gate";

export interface DropZoneConfig {
  id: DropZoneId;
  name: string;
  shortName: string;
  landmark: string;
  lat: number;
  lng: number;
}

export const CAMPUS_CONFIG = {
  name: "Your College",
  shortName: "YC",
  cityName: "Greater Noida / City Hub",
  distanceToCityKm: 18,
  shuttleTravelMin: 45,
  shuttleBufferMin: 15,
  verifiedLabel: "Student Rewards Verified",
  defaultMessHostel: "Hostel B",
  coordinates: { lat: 28.5267, lng: 77.5754 },
  dropZones: [
    {
      id: "main_gate",
      name: "Main Campus Gate",
      shortName: "Main Gate",
      landmark: "Gate 1 Security Desk",
      lat: 28.528,
      lng: 77.574,
    },
    {
      id: "block_b_gate",
      name: "Block B Hostel Gate",
      shortName: "Block B",
      landmark: "Hostel B/C Central Arch",
      lat: 28.5258,
      lng: 77.5762,
    },
    {
      id: "girls_hostel_gate",
      name: "Girls' Hostel Gate",
      shortName: "GH Gate",
      landmark: "Towers E & F Guard Post",
      lat: 28.5245,
      lng: 77.5778,
    },
  ] as DropZoneConfig[],
  hostels: [
    { id: "hostel_a", name: "Hostel A (Aryabhata)", shortName: "Hostel A", dropZone: "main_gate", gender: "boys", distanceToGateMeters: 320 },
    { id: "hostel_b", name: "Hostel B (Bhaskara)", shortName: "Hostel B", dropZone: "block_b_gate", gender: "boys", distanceToGateMeters: 180 },
    { id: "hostel_c", name: "Hostel C (Chanakya)", shortName: "Hostel C", dropZone: "block_b_gate", gender: "boys", distanceToGateMeters: 220 },
    { id: "hostel_d", name: "Hostel D (Dhruva)", shortName: "Hostel D", dropZone: "main_gate", gender: "boys", distanceToGateMeters: 410 },
    { id: "hostel_e", name: "Hostel E (Gargi)", shortName: "Hostel E", dropZone: "girls_hostel_gate", gender: "girls", curfewHour: "21:30", distanceToGateMeters: 160 },
    { id: "hostel_f", name: "Hostel F (Maitreyi)", shortName: "Hostel F", dropZone: "girls_hostel_gate", gender: "girls", curfewHour: "21:30", distanceToGateMeters: 240 },
  ] as HostelConfig[],
  departments: ["CSE", "ECE", "ME", "Design", "Economics", "Biotech", "MBA"],
  quietHours: { startHour: 23, endHour: 7 },
  teamName: "TEAM BIRYANI",
};

export function getHostelById(id: string): HostelConfig {
  return CAMPUS_CONFIG.hostels.find((h) => h.id === id) ?? CAMPUS_CONFIG.hostels[1];
}

export function getDropZoneById(id: DropZoneId): DropZoneConfig {
  return CAMPUS_CONFIG.dropZones.find((z) => z.id === id) ?? CAMPUS_CONFIG.dropZones[1];
}
