import { StyleSheet, Text, View } from "react-native";

import { radii } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";
import type { OrderStatus } from "@/types";

const statusColors: Record<OrderStatus, string> = {
  pending: "#F59E0B",
  confirmed: "#004CFF",
  processing: "#FF9800",
  shipped: "#9C27B0",
  delivered: "#08A81D",
  cancelled: "#B3261E",
};

type OrderStatusBadgeProps = {
  status: OrderStatus;
};

export default function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: statusColors[status] }]}>
      <Text style={styles.text}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  text: {
    ...typePresets.labelSm,
    color: "#FFFFFF",
    textTransform: "capitalize",
  },
});
