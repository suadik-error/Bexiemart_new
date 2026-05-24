import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { VendorSearchBar, vendorPalette } from "@/components/vendor/VendorUi";
import { useVendorOrders } from "@/hooks/useVendor";
import type { OrdersStackParamList } from "@/navigation/vendorTypes";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";
import type { OrderStatus } from "@/types";
import { formatDate } from "@/utils/format";

const statusTone: Record<OrderStatus, string> = {
  pending: "#FFD36A",
  confirmed: "#3E6CFF",
  processing: "#3E6CFF",
  shipped: "#3E6CFF",
  delivered: "#49AE4E",
  cancelled: "#FF3B3F",
};

export default function OrdersScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<OrdersStackParamList>>();
  const [query, setQuery] = useState("");
  const ordersQuery = useVendorOrders();
  const orders = (ordersQuery.data ?? []).filter((order) =>
    [order.id, order.customerName, order.items.map((item) => item.productName).join(" ")]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  if (ordersQuery.isLoading && !ordersQuery.data) {
    return <LoadingSpinner fullScreen label="Loading orders..." variant="light" />;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        contentContainerStyle={styles.content}
        data={orders}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.emptyText}>No orders yet</Text>}
        ListHeaderComponent={
          <View style={styles.header}>
            <VendorSearchBar
              onChangeText={setQuery}
              placeholder="Search Orders"
              rightIcon="options-outline"
              value={query}
            />
            <Text style={styles.title}>My Orders</Text>
          </View>
        }
        refreshControl={
          <RefreshControl
            onRefresh={() => {
              void ordersQuery.refetch();
            }}
            refreshing={ordersQuery.isRefetching}
            tintColor={vendorPalette.blue}
          />
        }
        renderItem={({ item }) => (
          <View style={styles.orderRow}>
            <View style={styles.orderMain}>
              <Text style={styles.orderId}>Order #{item.id}</Text>
              <Text style={styles.customer}>{item.customerName}</Text>
              <Text numberOfLines={1} style={styles.itemsText}>
                {item.items.map((orderItem) => `${orderItem.quantity}x ${orderItem.productName}`).join(", ")}
              </Text>
              <Text style={styles.dateChip}>{formatDate(item.createdAt, { month: "long", day: "2-digit", year: "numeric" })}</Text>
            </View>
            <View style={styles.orderSide}>
              <View style={[styles.statusPill, { backgroundColor: statusTone[item.status] }]}>
                <Text style={styles.statusText}>{item.status}</Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => navigation.navigate("VendorOrderDetails", { orderId: item.id })}
                style={styles.detailsButton}
              >
                <Text style={styles.detailsText}>Details</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: 120,
    backgroundColor: colors.white,
  },
  header: {
    gap: spacing.xl,
    marginBottom: spacing.lg,
  },
  title: { ...typePresets.h1, color: vendorPalette.text },
  orderRow: {
    minHeight: 144,
    borderBottomWidth: 1,
    borderBottomColor: vendorPalette.divider,
    flexDirection: "row",
    paddingVertical: spacing.lg,
  },
  orderMain: { flex: 1 },
  orderSide: {
    width: 104,
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  orderId: { ...typePresets.label, color: vendorPalette.text },
  customer: { ...typePresets.h5, color: vendorPalette.text, marginTop: spacing.sm },
  itemsText: { ...typePresets.caption, color: colors.black, marginTop: spacing.xs },
  dateChip: {
    ...typePresets.caption,
    alignSelf: "flex-start",
    color: vendorPalette.text,
    backgroundColor: vendorPalette.input,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.sm,
  },
  statusPill: {
    width: 104,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  statusText: {
    ...typePresets.caption,
    color: colors.black,
    textTransform: "capitalize",
  },
  detailsButton: {
    minWidth: 86,
    height: 30,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: vendorPalette.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  detailsText: { ...typePresets.bodyLg, color: vendorPalette.blue },
  emptyText: {
    ...typePresets.bodyLg,
    color: vendorPalette.muted,
    textAlign: "center",
    marginTop: 220,
  },
});
