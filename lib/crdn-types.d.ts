export type DisasterType =
  | "Flood"
  | "Heatwave"
  | "Drought"
  | "Cyclone"
  | "Landslide"
  | "Wildfire"
  | "Earthquake";

export type SeverityLevel = "Low" | "Moderate" | "High" | "Critical";

export type ObservationStatus =
  | "Verified"
  | "Pending Sync"
  | "Local Draft"
  | "Needs Review";

export interface ClimateObservation {
  id: string;
  type: DisasterType;
  severity: SeverityLevel;
  region: string;
  latitude: number;
  longitude: number;
  populationAffected: number;
  infrastructureImpact: string;
  waterAvailability: string;
  powerStatus: string;
  description: string;
  status: ObservationStatus;
  timestamp: string;
  completeness: number;
}

export interface ResearchMetric {
  label: string;
  value: string | number;
  tone: "blue" | "green" | "amber" | "red";
}

export interface ResilienceLabState {
  offlineMode: boolean;
  latency: number;
  packetLoss: number;
  intermittent: boolean;
  regionalFailure: boolean;
  backlog: number;
}
