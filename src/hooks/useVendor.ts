import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createCoupon,
  createProduct,
  deleteProduct,
  getProductCategories,
  getVendorCoupon,
  getVendorCoupons,
  getVendorEarnings,
  getVendorOrderDetail,
  getVendorOrders,
  getVendorProduct,
  getVendorProducts,
  getVendorStats,
  updateCoupon,
  updateOrderStatus,
  updateProduct,
  updateShopProfile,
  withdrawEarnings,
} from "@/api/vendor";
import type {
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
  VendorStats,
  WithdrawEarningsDto,
} from "@/types";

export const vendorQueryKeys = {
  all: ["vendor"] as const,
  stats: () => [...vendorQueryKeys.all, "stats"] as const,
  products: () => [...vendorQueryKeys.all, "products"] as const,
  product: (id: string) => [...vendorQueryKeys.products(), id] as const,
  coupons: () => [...vendorQueryKeys.all, "coupons"] as const,
  coupon: (id: string) => [...vendorQueryKeys.coupons(), id] as const,
  orders: (status?: OrderStatus) =>
    [...vendorQueryKeys.all, "orders", status ?? "all"] as const,
  order: (id: string) => [...vendorQueryKeys.all, "order", id] as const,
  earnings: () => [...vendorQueryKeys.all, "earnings"] as const,
  categories: () => [...vendorQueryKeys.all, "categories"] as const,
};

export function useVendorStats() {
  return useQuery<VendorStats>({
    queryKey: vendorQueryKeys.stats(),
    queryFn: getVendorStats,
    staleTime: 60_000,
  });
}

export function useVendorProducts() {
  return useQuery<Product[]>({
    queryKey: vendorQueryKeys.products(),
    queryFn: getVendorProducts,
    staleTime: 30_000,
  });
}

export function useVendorProduct(productId?: string) {
  return useQuery<Product>({
    queryKey: vendorQueryKeys.product(productId ?? "unknown"),
    queryFn: () => getVendorProduct(productId!),
    enabled: Boolean(productId),
  });
}

export function useVendorCoupons() {
  return useQuery<Coupon[]>({
    queryKey: vendorQueryKeys.coupons(),
    queryFn: getVendorCoupons,
    staleTime: 30_000,
  });
}

export function useVendorCoupon(couponId?: string) {
  return useQuery<Coupon>({
    queryKey: vendorQueryKeys.coupon(couponId ?? "unknown"),
    queryFn: () => getVendorCoupon(couponId!),
    enabled: Boolean(couponId),
  });
}

export function useVendorCategories() {
  return useQuery({
    queryKey: vendorQueryKeys.categories(),
    queryFn: getProductCategories,
    staleTime: 300_000,
  });
}

export function useVendorOrders(status?: OrderStatus) {
  return useQuery<VendorOrder[]>({
    queryKey: vendorQueryKeys.orders(status),
    queryFn: () => getVendorOrders(status),
    staleTime: 30_000,
  });
}

export function useVendorOrderDetail(orderId?: string) {
  return useQuery<VendorOrder>({
    queryKey: vendorQueryKeys.order(orderId ?? "unknown"),
    queryFn: () => getVendorOrderDetail(orderId!),
    enabled: Boolean(orderId),
  });
}

export function useVendorEarnings() {
  return useQuery<VendorEarning>({
    queryKey: vendorQueryKeys.earnings(),
    queryFn: getVendorEarnings,
    staleTime: 60_000,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateProductDto) => createProduct(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: vendorQueryKeys.products() });
      void queryClient.invalidateQueries({ queryKey: vendorQueryKeys.stats() });
    },
  });
}

export function useCreateCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCouponDto) => createCoupon(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: vendorQueryKeys.coupons() });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProductDto }) =>
      updateProduct(id, data),
    onSuccess: (product) => {
      queryClient.setQueryData<Product>(vendorQueryKeys.product(product.id), product);
      void queryClient.invalidateQueries({ queryKey: vendorQueryKeys.products() });
      void queryClient.invalidateQueries({ queryKey: vendorQueryKeys.stats() });
    },
  });
}

export function useUpdateCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCouponDto }) =>
      updateCoupon(id, data),
    onSuccess: (coupon) => {
      queryClient.setQueryData<Coupon>(vendorQueryKeys.coupon(coupon.id), coupon);
      void queryClient.invalidateQueries({ queryKey: vendorQueryKeys.coupons() });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: vendorQueryKeys.products() });
      void queryClient.invalidateQueries({ queryKey: vendorQueryKeys.stats() });
    },
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      updateOrderStatus(id, status),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: vendorQueryKeys.orders() });
      void queryClient.invalidateQueries({
        queryKey: vendorQueryKeys.order(variables.id),
      });
      void queryClient.invalidateQueries({ queryKey: vendorQueryKeys.stats() });
      void queryClient.invalidateQueries({ queryKey: vendorQueryKeys.earnings() });
    },
  });
}

export function useWithdraw() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: WithdrawEarningsDto) => withdrawEarnings(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: vendorQueryKeys.earnings() });
    },
  });
}

export function useUpdateShop() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateShopDto) => updateShopProfile(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: vendorQueryKeys.all });
    },
  });
}
