import { Image } from "expo-image";
import { useRoute } from "@react-navigation/native";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { RadioMark, VendorHeader, vendorPalette } from "@/components/vendor/VendorUi";
import { useUpdateOrderStatus, useVendorOrderDetail } from "@/hooks/useVendor";
import { colors, shadows } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";
import type { OrderStatus } from "@/types";
import { formatCurrency, formatDate } from "@/utils/format";

function DetailRow({ label, value, chip }: { label: string; value: string; chip?: boolean }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, chip && styles.detailChip]}>{value}</Text>
    </View>
  );
}

export default function OrderDetailsScreen() {
  const route = useRoute();
  const orderId = (route.params as { orderId?: string } | undefined)?.orderId;
  const orderQuery = useVendorOrderDetail(orderId);
  const updateStatusMutation = useUpdateOrderStatus();
  const [status, setStatus] = useState<OrderStatus | null>(null);
  const order = orderQuery.data;

  const updateStatus = async (nextStatus: OrderStatus) => {
    if (!orderId) return;
    try {
      setStatus(nextStatus);
      await updateStatusMutation.mutateAsync({ id: orderId, status: nextStatus });
    } catch (error) {
      Alert.alert("Unable to update", error instanceof Error ? error.message : "Please try again.");
      setStatus(null);
    }
  };

  if (orderQuery.isLoading && !order) {
    return <LoadingSpinner fullScreen label="Loading order details..." variant="light" />;
  }

  if (!order) {
    return <LoadingSpinner fullScreen label="Order not found." variant="light" />;
  }

  const visibleStatus = status ?? order.status;
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <VendorHeader showBack title="Order Details" />
        <View style={styles.detailGroup}>
          <DetailRow label="Order Number" value={`#${order.id}`} />
          <DetailRow label="Status" value={visibleStatus} chip />
          <DetailRow label="Date" value={formatDate(order.createdAt, { month: "long", day: "2-digit", year: "numeric" })} />
          <DetailRow label="Payment Methods" value={order.paymentMethod === "momo" ? "Mobile Money" : order.paymentMethod ?? "Not specified"} />
          <DetailRow label="Total Amount" value={formatCurrency(order.totalPrice)} />
        </View>

        <View style={styles.detailGroup}>
          <DetailRow label="Customer" value={order.customerName} />
          <DetailRow label="Phone" value={order.customerPhone ?? "Not provided"} />
        </View>

        <Text style={styles.sectionTitle}>Products</Text>
        {order.items.map((item) => (
          <View key={item.id} style={styles.productRow}>
            {item.imageUrl ? (
              <Image source={{ uri: item.imageUrl }} style={styles.productImage} />
            ) : (
              <View style={[styles.productImage, styles.imagePlaceholder]} />
            )}
            <View style={styles.productCopy}>
              <Text style={styles.productName}>{item.productName}</Text>
              <Text style={styles.productQty}>X{item.quantity}</Text>
            </View>
            <Text style={styles.productPrice}>{formatCurrency(item.subtotal)}</Text>
          </View>
        ))}

        <View style={styles.addressBlock}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <View style={styles.addressRow}>
            <Text style={styles.addressName}>{order.customerName}</Text>
            <View style={styles.addressRight}>
              <Text style={styles.addressText}>{order.address || "No address provided"}</Text>
            </View>
          </View>
        </View>

        <View style={styles.statusGroup}>
          {(["processing", "delivered"] as OrderStatus[]).map((nextStatus) => (
            <TouchableOpacity
              key={nextStatus}
              activeOpacity={0.82}
              onPress={() => {
                void updateStatus(nextStatus);
              }}
              style={styles.statusRow}
            >
              <Text style={styles.statusLabel}>{nextStatus === "delivered" ? "Completed" : "Processing"}</Text>
              <RadioMark active={visibleStatus === nextStatus} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: 100,
    backgroundColor: colors.white,
  },
  detailGroup: {
    borderBottomWidth: 1,
    borderBottomColor: vendorPalette.divider,
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  detailRow: {
    minHeight: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.lg,
  },
  detailLabel: { ...typePresets.h5, color: vendorPalette.text },
  detailValue: {
    ...typePresets.bodyLg,
    color: vendorPalette.text,
    textAlign: "right",
    maxWidth: 190,
  },
  detailChip: {
    minWidth: 104,
    borderRadius: 8,
    backgroundColor: vendorPalette.input,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    textTransform: "capitalize",
    textAlign: "center",
    fontSize: 12,
  },
  sectionTitle: {
    ...typePresets.h5,
    color: vendorPalette.text,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: vendorPalette.divider,
    paddingBottom: spacing.lg,
  },
  productImage: {
    width: 92,
    height: 92,
    borderRadius: 6,
    backgroundColor: vendorPalette.input,
    ...shadows.sm,
  },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  productCopy: { flex: 1, gap: spacing.sm },
  productName: { ...typePresets.h5, color: vendorPalette.text },
  productQty: { ...typePresets.bodyLg, color: colors.black },
  productPrice: { ...typePresets.h5, color: vendorPalette.text },
  addressBlock: {
    borderBottomWidth: 1,
    borderBottomColor: vendorPalette.divider,
    paddingBottom: spacing.lg,
  },
  addressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.lg,
  },
  addressName: { ...typePresets.h5, color: vendorPalette.text },
  addressRight: { alignItems: "flex-end", gap: spacing.sm },
  addressText: { ...typePresets.bodyLg, color: vendorPalette.text },
  statusGroup: {
    marginTop: spacing.lg,
    gap: spacing.lg,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusLabel: { ...typePresets.h5, color: colors.black },
});
