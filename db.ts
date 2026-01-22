import { Product, Order, OrderStatus, InventoryTransaction, CourierBooking, SMSLog, User, UserRole, PaymentType, CourierSettings } from './types.ts';

class DB {
  private products: Product[] = [];
  private orders: Order[] = [];
  private courierSettings: CourierSettings = {
    pathao: { clientId: '', clientSecret: '', apiKey: '', isEnabled: false },
    redx: { apiToken: '', isEnabled: false },
    steadfast: { apiKey: '', secretKey: '', isEnabled: false },
    woocommerce: { siteUrl: '', consumerKey: '', consumerSecret: '', isEnabled: false }
  };
  private transactions: InventoryTransaction[] = [];
  private courierBookings: CourierBooking[] = [];
  private smsLogs: SMSLog[] = [];
  private users: User[] = [
    { id: 'u1', name: 'জায়েদ ওনার', phone: '01712345678', role: UserRole.ADMIN, businessName: 'জায়েদ ফ্যাশন' }
  ];

  constructor() {
    this.loadFromStorage();
    if (this.products.length === 0) {
      this.seedInitialData();
    }
  }

  private seedInitialData() {
    this.products = [
      {
        id: 'p1',
        name: 'ক্রস বডি ব্যাগ - লেদার',
        sku: 'BAG-CROSS-01',
        description: '১০০% খাঁটি চামড়ার তৈরি একটি অভিজাত ক্রস বডি ব্যাগ। যা আপনার দৈনন্দিন ব্যবহারে আনবে আভিজাত্য।',
        category: 'ফ্যাশন',
        buyingPrice: 550,
        sellingPrice: 990,
        stockQty: 20,
        lowStockAlertQty: 5,
        createdAt: new Date().toISOString(),
        source: 'Manual'
      }
    ];
    this.saveToStorage();
  }

  private loadFromStorage() {
    const p = localStorage.getItem('erp_products');
    const o = localStorage.getItem('erp_orders');
    const s = localStorage.getItem('erp_courier_settings');
    const b = localStorage.getItem('erp_bookings');

    if (p) this.products = JSON.parse(p);
    if (o) this.orders = JSON.parse(o);
    if (s) this.courierSettings = JSON.parse(s);
    if (b) this.courierBookings = JSON.parse(b);
  }

  private saveToStorage() {
    localStorage.setItem('erp_products', JSON.stringify(this.products));
    localStorage.setItem('erp_orders', JSON.stringify(this.orders));
    localStorage.setItem('erp_courier_settings', JSON.stringify(this.courierSettings));
    localStorage.setItem('erp_bookings', JSON.stringify(this.courierBookings));
  }

  private isHighRisk(order: Partial<Order>): boolean {
    const historyCount = this.orders.filter(o => o.phone === order.phone).length;
    const isNew = historyCount === 0;
    const highAmount = (order.totalPayable || 0) > 1500;
    const nonDhaka = order.city !== 'ঢাকা';
    return isNew && highAmount && nonDhaka;
  }

  getCourierSettings() { return this.courierSettings; }
  updateCourierSettings(settings: CourierSettings) {
    this.courierSettings = settings;
    this.saveToStorage();
  }

  getProducts() { return this.products; }
  getProduct(id: string) { return this.products.find(p => p.id === id); }
  getProductByExternalId(extId: string) { return this.products.find(p => p.externalId === extId); }
  
  addProduct(p: Omit<Product, 'id' | 'createdAt'>) {
    const newProduct = { ...p, id: Math.random().toString(36).substr(2, 9), createdAt: new Date().toISOString() };
    this.products.push(newProduct as Product);
    this.saveToStorage();
    return newProduct;
  }

  updateProduct(id: string, updates: Partial<Product>) {
    this.products = this.products.map(p => p.id === id ? { ...p, ...updates } : p);
    this.saveToStorage();
  }

  deleteProduct(id: string) {
    this.products = this.products.filter(p => p.id !== id);
    this.saveToStorage();
  }

  getOrders() { return this.orders; }
  getOrder(id: string) { return this.orders.find(o => o.id === id); }
  getOrderByExternalId(extId: string) { return this.orders.find(o => o.externalId === extId); }
  getOrdersByPhone(phone: string) { return this.orders.filter(o => o.phone === phone); }
  
  addOrder(o: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'isHighRisk'>) {
    const orderNumber = `BD-${(1000 + this.orders.length + 1).toString().padStart(6, '0')}`;
    const newOrder: Order = {
      ...o,
      id: Math.random().toString(36).substr(2, 9),
      orderNumber,
      createdAt: new Date().toISOString(),
      isHighRisk: this.isHighRisk(o)
    };
    this.orders.unshift(newOrder);
    this.saveToStorage();
    return newOrder;
  }

  updateOrderStatus(id: string, status: OrderStatus, userId: string = 'u1') {
    const order = this.orders.find(o => o.id === id);
    if (!order) return;
    this.orders = this.orders.map(o => o.id === id ? { ...o, status } : o);
    this.saveToStorage();
  }

  bulkUpdateOrderStatus(ids: string[], status: OrderStatus, userId: string = 'u1') {
    ids.forEach(id => this.updateOrderStatus(id, status, userId));
    this.saveToStorage();
  }

  bookCourier(orderId: string, courierName: string, weight: number) {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return;
    const booking: CourierBooking = {
      id: Math.random().toString(36).substr(2, 9),
      orderId,
      courierName,
      trackingId: `TRK-${Math.floor(100000 + Math.random() * 900000)}`,
      status: 'Booked',
      codAmount: order.dueOnDelivery,
      weight,
      createdAt: new Date().toISOString()
    };
    this.courierBookings.push(booking);
    this.saveToStorage();
    return booking;
  }

  getBookingByOrderId(orderId: string) {
    return this.courierBookings.find(b => b.orderId === orderId);
  }

  getDashboardStats() {
    const today = new Date().toISOString().split('T')[0];
    const todayOrders = this.orders.filter(o => o.createdAt.startsWith(today));
    const sales = this.orders
      .filter(o => o.status !== OrderStatus.PENDING && o.status !== OrderStatus.RETURNED)
      .reduce((acc, o) => acc + o.totalPayable, 0);
    const lowStock = this.products.filter(p => p.stockQty <= p.lowStockAlertQty).length;
    
    return {
      today: {
        pending: todayOrders.filter(o => o.status === OrderStatus.PENDING).length,
        confirmed: todayOrders.filter(o => o.status === OrderStatus.CONFIRMED).length,
        shipped: todayOrders.filter(o => o.status === OrderStatus.SHIPPED).length,
        delivered: todayOrders.filter(o => o.status === OrderStatus.DELIVERED).length,
        returned: todayOrders.filter(o => o.status === OrderStatus.RETURNED).length,
      },
      totalSales: sales,
      lowStockCount: lowStock,
      returnRate: "0",
      highRiskOrders: this.orders.filter(o => o.isHighRisk && o.status === OrderStatus.PENDING).length
    };
  }
}

export const db = new DB();