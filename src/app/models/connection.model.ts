// connection.model.ts
export interface User {
    id?: string;
    name: string;
    email: string;
    userType: 'patient' | 'doctor';
    profileImage?: string;
    specialty?: string;
    hospital?: string;
    experience?: number;
    connectionRequests?: ConnectionRequest[];
    pendingConnections?: ConnectionRequest[];
    activeConnections?: string[];
    createdAt?: Date;
    updatedAt?: Date;
  }
  
  export interface ConnectionRequest {
    requestId: string;
    patientId: string;
    patientName: string;
    doctorId: string;
    doctorName: string;
    status: 'pending' | 'accepted' | 'rejected';
    createdAt: Date;
    updatedAt: Date;
  }
  
  export interface Doctor extends User {
    specialty: string;
    hospital?: string;
    experience?: number;
  }
  
  export interface Patient extends User {
    age?: number;
    medicalHistory?: string[];
  }