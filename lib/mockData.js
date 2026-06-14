export const disasterTypes = [
  "Flood",
  "Heatwave",
  "Drought",
  "Cyclone",
  "Landslide",
  "Wildfire",
  "Earthquake",
];

export const severityLevels = ["Low", "Moderate", "High", "Critical"];

export const regions = [
  "Bay of Bengal Coast",
  "Western Ghats",
  "Brahmaputra Basin",
  "Indo-Gangetic Plain",
  "Deccan Plateau",
  "Himalayan Foothills",
  "Central Drylands",
];

/**
 * @typedef {"Flood"|"Heatwave"|"Drought"|"Cyclone"|"Landslide"|"Wildfire"|"Earthquake"} DisasterType
 * @typedef {"Low"|"Moderate"|"High"|"Critical"} SeverityLevel
 * @typedef {"Verified"|"Pending Sync"|"Local Draft"|"Needs Review"} ObservationStatus
 *
 * @typedef {Object} ClimateObservation
 * @property {string} id
 * @property {DisasterType} type
 * @property {SeverityLevel} severity
 * @property {string} region
 * @property {number} latitude
 * @property {number} longitude
 * @property {number} populationAffected
 * @property {string} infrastructureImpact
 * @property {string} waterAvailability
 * @property {string} powerStatus
 * @property {string} description
 * @property {ObservationStatus} status
 * @property {string} timestamp
 * @property {number} completeness
 */

export const observations = [
  {
    id: "CRDN-OBS-24091",
    type: "Flood",
    severity: "Critical",
    region: "Brahmaputra Basin",
    latitude: 26.1445,
    longitude: 91.7362,
    populationAffected: 18400,
    infrastructureImpact: "Bridge access restricted; two arterial roads submerged",
    waterAvailability: "Contaminated",
    powerStatus: "Partial outage",
    description: "Rapid river level rise reported across low-lying settlements with restricted access corridors.",
    status: "Pending Sync",
    timestamp: "2026-06-14T09:42:00+05:30",
    completeness: 94,
  },
  {
    id: "CRDN-OBS-24087",
    type: "Heatwave",
    severity: "High",
    region: "Indo-Gangetic Plain",
    latitude: 28.6139,
    longitude: 77.209,
    populationAffected: 92000,
    infrastructureImpact: "Cooling shelters operating above capacity",
    waterAvailability: "Low pressure",
    powerStatus: "Stable",
    description: "Surface temperature anomalies exceed seasonal thresholds for a third consecutive observation cycle.",
    status: "Verified",
    timestamp: "2026-06-14T08:15:00+05:30",
    completeness: 98,
  },
  {
    id: "CRDN-OBS-24076",
    type: "Cyclone",
    severity: "Critical",
    region: "Bay of Bengal Coast",
    latitude: 19.076,
    longitude: 84.8777,
    populationAffected: 41000,
    infrastructureImpact: "Coastal embankment damage; mobile towers degraded",
    waterAvailability: "Restricted",
    powerStatus: "Major outage",
    description: "High wind field and storm surge impacts concentrated along exposed coastal blocks.",
    status: "Needs Review",
    timestamp: "2026-06-13T22:30:00+05:30",
    completeness: 87,
  },
  {
    id: "CRDN-OBS-24063",
    type: "Drought",
    severity: "Moderate",
    region: "Central Drylands",
    latitude: 23.1765,
    longitude: 75.7885,
    populationAffected: 12700,
    infrastructureImpact: "Reservoir drawdown; tanker routes active",
    waterAvailability: "Severe scarcity",
    powerStatus: "Stable",
    description: "Field team notes persistent groundwater stress and declining storage across local reservoirs.",
    status: "Verified",
    timestamp: "2026-06-13T15:05:00+05:30",
    completeness: 96,
  },
  {
    id: "CRDN-OBS-24052",
    type: "Landslide",
    severity: "High",
    region: "Himalayan Foothills",
    latitude: 30.3165,
    longitude: 78.0322,
    populationAffected: 5300,
    infrastructureImpact: "Slope failure blocking primary road segment",
    waterAvailability: "Available",
    powerStatus: "Partial outage",
    description: "Clustered slope instability after intense precipitation, with road clearance pending.",
    status: "Local Draft",
    timestamp: "2026-06-13T11:18:00+05:30",
    completeness: 73,
  },
  {
    id: "CRDN-OBS-24041",
    type: "Wildfire",
    severity: "Moderate",
    region: "Western Ghats",
    latitude: 12.9716,
    longitude: 77.5946,
    populationAffected: 2100,
    infrastructureImpact: "Smoke affects highway visibility",
    waterAvailability: "Available",
    powerStatus: "Stable",
    description: "Thermal hotspot cluster detected near forest boundary; ground confirmation in progress.",
    status: "Verified",
    timestamp: "2026-06-12T18:55:00+05:30",
    completeness: 91,
  },
];

export const eventFeed = [
  { title: "Cyclone landfall window narrowed", region: "Bay of Bengal Coast", time: "12 min ago", level: "Critical" },
  { title: "Satellite rainfall anomaly detected", region: "Brahmaputra Basin", time: "34 min ago", level: "High" },
  { title: "Cooling shelter load increased", region: "Indo-Gangetic Plain", time: "1 hr ago", level: "High" },
  { title: "Field validation packet received", region: "Western Ghats", time: "2 hrs ago", level: "Moderate" },
];

export const monthlyTrends = [
  { label: "Jan", value: 38 },
  { label: "Feb", value: 46 },
  { label: "Mar", value: 57 },
  { label: "Apr", value: 83 },
  { label: "May", value: 104 },
  { label: "Jun", value: 142 },
  { label: "Jul", value: 166 },
  { label: "Aug", value: 159 },
  { label: "Sep", value: 121 },
  { label: "Oct", value: 88 },
  { label: "Nov", value: 61 },
  { label: "Dec", value: 44 },
];

export const growthSeries = [
  { label: "W1", value: 1100 },
  { label: "W2", value: 1260 },
  { label: "W3", value: 1540 },
  { label: "W4", value: 1910 },
  { label: "W5", value: 2380 },
  { label: "W6", value: 2870 },
];

export const typeDistribution = [
  { label: "Flood", value: 28 },
  { label: "Heatwave", value: 22 },
  { label: "Drought", value: 16 },
  { label: "Cyclone", value: 13 },
  { label: "Landslide", value: 9 },
  { label: "Wildfire", value: 8 },
  { label: "Earthquake", value: 4 },
];

export const severityDistribution = [
  { label: "Low", value: 18 },
  { label: "Moderate", value: 34 },
  { label: "High", value: 31 },
  { label: "Critical", value: 17 },
];

export const regionCoverage = [
  { label: "Bay Coast", value: 86 },
  { label: "Brahmaputra", value: 92 },
  { label: "I-G Plain", value: 78 },
  { label: "Drylands", value: 67 },
  { label: "Foothills", value: 71 },
  { label: "Ghats", value: 74 },
];

export const recoveryTimeline = [
  { label: "00:00", value: 42 },
  { label: "00:15", value: 58 },
  { label: "00:30", value: 63 },
  { label: "00:45", value: 77 },
  { label: "01:00", value: 84 },
  { label: "01:15", value: 91 },
  { label: "01:30", value: 96 },
];
