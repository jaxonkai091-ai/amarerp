
export enum UserRole {
  ADMIN = 'Admin',
  STAFF = 'Staff'
}

export enum OrderStatus {
  PENDING = 'Pending',
  CONFIRMED = 'Confirmed',
  PACKED = 'Packed',
  SHIPPED = 'Shipped',
  DELIVERED = 'Delivered',
  RETURNED = 'Returned'
}

export enum PaymentType {
  COD = 'COD',
  PARTIAL_COD = 'Partial COD',
  FULL_PAID = 'Full Paid'
}

export interface User {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  businessName: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  category: string;
  buyingPrice: number;
  sellingPrice: number;
  stockQty: number;
  lowStockAlertQty: number;
  createdAt: string;
  externalId?: string; // WordPress Product ID
  source?: 'Manual' | 'WordPress';
}

export interface InventoryTransaction {
  id: string;
  productId: string;
  qtyChange: number;
  reason: string;
  referenceOrderId?: string;
  createdAt: string;
  createdBy: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  sku: string;
  productName: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  area: string;
  source: string;
  notes: string;
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  totalPayable: number;
  paymentType: PaymentType;
  advancePaid: number;
  dueOnDelivery: number;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
  createdBy: string;
  isHighRisk?: boolean;
  externalId?: string; // WordPress Order ID
}

export interface CourierBooking {
  id: string;
  orderId: string;
  courierName: string;
  trackingId: string;
  status: 'Booked' | 'Picked' | 'Delivered' | 'Returned';
  codAmount: number;
  weight: number;
  createdAt: string;
  isApiBooked?: boolean;
}

export interface SMSLog {
  id: string;
  orderId: string;
  phone: string;
  message: string;
  status: 'Queued' | 'Sent' | 'Failed';
  createdAt: string;
}

export interface CourierSettings {
  pathao: {
    clientId: string;
    clientSecret: string;
    apiKey: string;
    isEnabled: boolean;
  };
  redx: {
    apiToken: string;
    isEnabled: boolean;
  };
  steadfast: {
    apiKey: string;
    secretKey: string;
    isEnabled: boolean;
  };
  woocommerce?: {
    siteUrl: string;
    consumerKey: string;
    consumerSecret: string;
    isEnabled: boolean;
  };
}
