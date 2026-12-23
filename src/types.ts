export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';

export interface Donor {
  id?: string | number;
  name: string;
  bloodgroup?: string;
  bloodGroup?: string;
  blood_group?: string;
  province: string;
  city: string;
  tehsil?: string;
  area?: string;
  hospital_near?: string;
  phone?: string;
  contact?: string;
  whatsapp?: string;
  whatsapp_number?: string;
  photo_url?: string;
  avatar_url?: string;
  available?: boolean;
  availability?: boolean;
  last_donation?: string;
  last_donated?: string;
  total_donations?: number;
  prayer_count?: number;
  verified?: boolean;
  notes?: string;
  created_at?: string;
}

export interface BloodRequest {
  id?: string | number;
  patient_name: string;
  blood_group: string;
  province: string;
  city: string;
  tehsil?: string;
  hospital: string;
  contact: string;
  whatsapp?: string;
  urgency: string;
  units_needed?: number | string;
  notes?: string;
  created_at?: string;
  is_resolved?: boolean;
}

export interface NearbyCityMapping {
  [city: string]: string[];
}
