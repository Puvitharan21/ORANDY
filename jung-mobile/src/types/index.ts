// Type definitions for ORADY mobile application
export interface User {
  id: number;
  name: string;
  phone: string;
  email?: string;
  user_type: string;
}

export interface RideRequest {
  id: number;
  student_id: number;
  pickup_address: string;
  destination_address: string;
  vehicle_type: string;
  fare_amount: number;
  status: string;
}
