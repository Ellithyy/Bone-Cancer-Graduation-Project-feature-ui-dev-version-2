export interface Diagnosis {
  id: string;
  condition: string;
  createdAt: Date;
  cancerType: string;
  cancerStage: string;
  cancerLocation: string;
  confidence: number;
  suggestedTreatments: string[];
  patientId: string;
  patientName: string;
  scanId: string;
  scanDate: string;
  status: string;
  notes: string;
  doctorId: string;
  doctorName: string;
  requestId: string;
  aiDiagnosis: {
    result: string;
    cancerType: string;
    stage: string;
    location: string;
    confidence: number;
    notes: string;
  };
}

export interface Doctor {
  id: string;
  name: string;
  specialty?: string;
  specialization?: string[];
  [key: string]: any;
}
