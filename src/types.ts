export type UserRole = "admin" | "manager" | "user";
export type UserStatus = "active" | "inactive";

export interface User {
  id: number;
  email: string;
  password?: string;
  name: string;
  role: UserRole;
  status?: UserStatus;
  phone?: string;
  position?: string;
  department?: string;
  permissions?: string[];
  lastLogin?: string;
  registrationDate?: string;
  createdAt?: string;
  language?: string;
  theme?: string;
}

export interface Client {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  company: string;
  createdAt: string;
}

export interface SaleProduct {
  id: number;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Sale {
  id: number;
  clientId: number;
  clientName: string;
  products: SaleProduct[];
  totalAmount: number;
  discount: number;
  finalAmount: number;
  status: "new" | "processing" | "completed" | "cancelled";
  paymentMethod: "cash" | "card" | "transfer";
  date: string;
  notes?: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  available: number;
}

export interface ActivityLog {
  id: number;
  userId: number;
  action: string;
  date: string;
  details?: string;
}
