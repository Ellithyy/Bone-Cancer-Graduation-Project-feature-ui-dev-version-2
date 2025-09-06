export interface Diagnosis {
  id: string;
  patientId: string;
  patientName: string;
  scanId: string;
  age?: number;
  //imageUrl: string;

  scanDate: string;
  aiDiagnosis: {
    result: string;
    cancerType: string;
    stage: string;
    location: string;
    confidence: number;
    notes: string;
  };
  status: string;
  createdAt?: any;

  // Added properties to align with component usage
  condition?: string;
  cancerType?: string;
  cancerStage?: string;
  cancerLocation?: string;
  confidence?: number;
  suggestedTreatments?: string[];
  doctorId?: string;
  doctorName?: string;
  requestId?: string;
  notes?: string;
  imageUrl?: string;
}

export interface Doctor {
  uid: string;
  id?: string;
  name: string;
  specialty?: string;
  specialization?: string[];
  avatarUrl?: string;
  email: string;
  hospital?: string;
  experience?: number;
  rating?: number;
  online?: boolean;
  lastActive?: Date;
}
