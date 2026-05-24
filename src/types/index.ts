export type Role = "customer" | "vendor";

export type DiscountType = "none" | "percentage" | "fixed";
export type DeliveryUnit = "hours" | "days";
export type ProductStatus = "active" | "inactive" | "draft";
export type PaymentMethod = "card" | "momo" | "cash" | "bank";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";
export type EarningTransactionType = "credit" | "debit";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  avatarUrl?: string;
}

export interface Category {
  id: string;
  name: string;
  slug?: string;
  imageUrl?: string;
}

export interface DeliveryOptionInput {
  type: string;
  fee: number;
  duration: number;
  unit: DeliveryUnit;
}

export interface DeliveryOption extends DeliveryOptionInput {
  id?: string;
}

export interface ProductImage {
  id?: string;
  url: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  description?: string;
  images?: string[];
  imageUrls?: string[];
  gallery?: ProductImage[];
  quantity?: number;
  color?: string;
  categoryId?: string;
  category?: Category | null;
  status?: ProductStatus;
  rating?: number;
  reviewCount?: number;
  isFavorite?: boolean;
  discountAmount?: number;
  discountType?: DiscountType;
  deliveryOptions?: DeliveryOption[];
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderItem {
  id: string;
  productId?: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  imageUrl?: string;
  color?: string;
}

export interface VendorOrder {
  id: string;
  status: OrderStatus;
  totalPrice: number;
  items: OrderItem[];
  customerName: string;
  customerPhone?: string;
  address: string;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  deliveryOptionName?: string;
  deliveryFee?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface VendorShop {
  id: string;
  name: string;
  description?: string;
  location?: string;
  contact?: string;
  deliveryRange?: string;
  logo?: string;
  createdAt?: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: Exclude<DiscountType, "none">;
  discountAmount: number;
  expiresAt: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface VendorStats {
  totalProducts: number;
  totalOrders: number;
  totalEarnings: number;
  pendingOrders: number;
}

export interface EarningTransaction {
  id: string;
  amount: number;
  type: EarningTransactionType;
  orderRef?: string;
  description?: string;
  date: string;
}

export interface VendorEarning {
  totalAmount: number;
  pendingCommission: number;
  totalWithdrawn: number;
  availableBalance?: number;
  transactions: EarningTransaction[];
}

export interface CreateProductDto {
  name: string;
  description: string;
  price: number;
  discountAmount?: number;
  discountType?: DiscountType;
  quantity: number;
  color?: string;
  categoryId: string;
  images: string[];
  deliveryOptions: DeliveryOptionInput[];
}

export type UpdateProductDto = Partial<CreateProductDto> & {
  status?: ProductStatus;
};

export interface CreateCouponDto {
  code: string;
  discountType: Exclude<DiscountType, "none">;
  discountAmount: number;
  expiresAt: string;
}

export type UpdateCouponDto = Partial<CreateCouponDto>;

export interface WithdrawEarningsDto {
  amount: number;
  destination: string;
}

export interface UpdateShopDto {
  name?: string;
  description?: string;
  location?: string;
  contact?: string;
  deliveryRange?: string;
  logo?: string;
}
