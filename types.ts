
export interface ElectricalData {
  timestamp: number;
  voltage: number;
  current: number;
  frequency: number;
  powerFactor: number;
  activePower: number;
  reactivePower: number;
  apparentPower: number;
  energy: number; 
  cost: number;   
  status: 'normal' | 'warning' | 'critical';
  vPeak?: number;
  temperatures?: number[];
  sdStatus?: boolean; 
}

export interface SDLogRow {
  timeMs: number;
  vRms: number;
  iRms: number;
  p: number;
  wh: number;
  temps: number[];
}

export interface SerialLogEntry {
  timestamp: number;
  direction: 'in' | 'out';
  text: string;
}

export interface CalibrationConfig {
  voltCal: number;
  currCal: number;
  tempOffset: number;
  shuntRes: number;
}

export interface AIAnalysisResult {
  summary: string;
  anomalies: string[];
  recommendations: string[];
  efficiencyScore: number;
}
