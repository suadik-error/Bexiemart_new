import client from "@/api/client";
import type {
  Category,
  Coupon,
  CreateCouponDto,
  CreateProductDto,
  OrderStatus,
  Product,
  UpdateCouponDto,
  UpdateProductDto,
  UpdateShopDto,
  VendorEarning,
  VendorOrder,
  VendorShop,
  VendorStats,
  WithdrawEarningsDto,
} from "@/types";

function withStatus(status?: OrderStatus) {
  return status ? { params: { status } } : undefined;
}

export async function getVendorStats(): Promise<VendorStats> {
  const res = await client.get<VendorStats>("/vendor/stats");
  return res.data;
}

export async function getVendorProducts(): Promise<Product[]> {
  const res = await client.get<Product[]>("/vendor/products");
  return res.data;
}

export async function getVendorProduct(id: string): Promise<Product> {
  const res = await client.get<Product>(`/vendor/products/${id}`);
  return res.data;
}

export async function getVendorCoupons(): Promise<Coupon[]> {
  const res = await client.get<Coupon[]>("/vendor/coupons");
  return res.data;
}

export async function getVendorCoupon(id: string): Promise<Coupon> {
  const res = await client.get<Coupon>(`/vendor/coupons/${id}`);
  return res.data;
}

export async function createProduct(data: CreateProductDto): Promise<Product> {
  const res = await client.post<Product>("/vendor/products", data);
  return res.data;
}

export async function createCoupon(data: CreateCouponDto): Promise<Coupon> {
  const res = await client.post<Coupon>("/vendor/coupons", data);
  return res.data;
}

export async function updateProduct(
  id: string,
  data: UpdateProductDto,
): Promise<Product> {
  const res = await client.put<Product>(`/vendor/products/${id}`, data);
  return res.data;
}

export async function updateCoupon(
  id: string,
  data: UpdateCouponDto,
): Promise<Coupon> {
  const res = await client.put<Coupon>(`/vendor/coupons/${id}`, data);
  return res.data;
}

export async function deleteProduct(id: string): Promise<void> {
  await client.delete(`/vendor/products/${id}`);
}

export async function getVendorOrders(status?: OrderStatus): Promise<VendorOrder[]> {
  const res = await client.get<VendorOrder[]>("/vendor/orders", withStatus(status));
  return res.data;
}

export async function getVendorOrderDetail(id: string): Promise<VendorOrder> {
  const res = await client.get<VendorOrder>(`/vendor/orders/${id}`);
  return res.data;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<void> {
  await client.patch(`/vendor/orders/${id}/status`, { status });
}

export async function getVendorEarnings(): Promise<VendorEarning> {
  const res = await client.get<VendorEarning>("/vendor/earnings");
  return res.data;
}

export async function withdrawEarnings(data: WithdrawEarningsDto): Promise<void> {
  await client.post("/vendor/earnings/withdraw", data);
}

export async function updateShopProfile(data: UpdateShopDto): Promise<VendorShop> {
  const res = await client.patch<VendorShop>("/vendor/shop", data);
  return res.data;
}

export async function getProductCategories(): Promise<Category[]> {
  const res = await client.get<Category[]>("/products/categories");
  return res.data;
}
