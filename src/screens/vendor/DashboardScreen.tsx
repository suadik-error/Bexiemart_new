import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useMemo } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { VendorHeader, vendorPalette } from "@/components/vendor/VendorUi";
import { useVendorOrders, useVendorStats } from "@/hooks/useVendor";
import type { DashboardStackParamList } from "@/navigation/vendorTypes";
import { colors, radii } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";
import type { VendorOrder } from "@/types";
import { formatCurrency, formatDate } from "@/utils/format";

const chartPink = "#FF66A5";

type OverviewCardProps = {
  iconName: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string | number;
  tone: string;
  iconColor: string;
};

function OverviewCard({ iconName, label, value, tone, iconColor }: OverviewCardProps) {
  return (
    <View style={[styles.overviewCard, { backgroundColor: tone }]}>
      <Ionicons color={iconColor} name={iconName} size={24} />
      <Text style={styles.overviewLabel}>{label}</Text>
      <Text style={styles.overviewValue}>{value}</Text>
    </View>
  );
}

function QuickAction({
  iconName,
  label,
  onPress,
}: {
  iconName: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity activeOpacity={0.86} onPress={onPress} style={styles.quickAction}>
      <View style={styles.quickActionCircle}>
        <Ionicons color={colors.white} name={iconName} size={24} />
      </View>
      <Text style={styles.quickActionText}>{label}</Text>
    </TouchableOpacity>
  );
}

function TrendChart({ orders }: { orders: VendorOrder[] }) {
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const data = useMemo(() => {
    const totals = new Array(labels.length).fill(0) as number[];
    orders.forEach((order) => {
      const date = new Date(order.createdAt);
      if (!Number.isNaN(date.getTime()) && order.status !== "cancelled") {
        const index = (date.getDay() + 6) % 7;
        totals[index] += order.totalPrice;
      }
    });
    return totals;
  }, [labels.length, orders]);

  const max = Math.max(...data, 0);
  const safeMax = max > 0 ? max : 1;
  const yAxisLabels = [1, 0.8, 0.6, 0.4, 0.2, 0].map((step) =>
    formatCurrency(safeMax * step),
  );
  const points = data.map((value, index) => ({
    x: 28 + index * 43,
    y: 150 - (value / safeMax) * 135,
  }));

  return (
    <View style={styles.chartWrap}>
      <View style={styles.chartAxis}>
        {yAxisLabels.map((label) => (
          <Text key={label} style={styles.axisText}>{label}</Text>
        ))}
      </View>
      <View style={styles.chartPlot}>
        {[0, 1, 2, 3, 4, 5].map((line) => (
          <View key={line} style={[styles.gridLine, { top: 10 + line * 24 }]} />
        ))}
        {[0, 1, 2, 3, 4, 5, 6].map((line) => (
          <View key={line} style={[styles.gridColumn, { left: 28 + line * 43 }]} />
        ))}
        {max > 0 ? points.slice(1).map((point, index) => {
          const previous = points[index];
          const dx = point.x - previous.x;
          const dy = point.y - previous.y;
          const length = Math.sqrt(dx * dx + dy * dy);
          const angle = Math.atan2(dy, dx);
          return (
            <View
              key={`${point.x}-${point.y}`}
              style={[
                styles.chartSegment,
                {
                  left: (previous.x + point.x) / 2 - length / 2,
                  top: (previous.y + point.y) / 2,
                  width: length,
                  transform: [{ rotateZ: `${angle}rad` }],
                },
              ]}
            />
          );
        }) : null}
        {max > 0 ? points.map((point, index) => (
          <View key={labels[index]} style={[styles.chartDot, { left: point.x - 4, top: point.y - 4 }]} />
        )) : null}
        <View style={styles.chartLabels}>
          {labels.map((label) => (
            <Text key={label} style={styles.chartLabel}>{label}</Text>
          ))}
        </View>
      </View>
    </View>
  );
}

export default function DashboardScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<DashboardStackParamList>>();
  const statsQuery = useVendorStats();
  const ordersQuery = useVendorOrders();
  const orders = ordersQuery.data ?? [];

  const pendingOrders = statsQuery.data?.pendingOrders ?? 0;
  const deliveredOrders = orders.filter((order) => order.status === "delivered").length;
  const cancelledOrders = orders.filter((order) => order.status === "cancelled").length;
  const activities = orders.slice(0, 4).map((order) => ({
    title: `Order #${order.id} was ${order.status === "cancelled" ? "cancelled" : "placed"}`,
    time: formatDate(order.createdAt, { month: "short", day: "numeric" }),
  }));

  const refreshAll = () => {
    void Promise.all([statsQuery.refetch(), ordersQuery.refetch()]);
  };

  const parentNavigation = navigation.getParent();
  const rootNavigate = (routeName: string, params?: Record<string, unknown>) => {
    (
      parentNavigation as
        | { navigate?: (name: string, nextParams?: Record<string, unknown>) => void }
        | undefined
    )?.navigate?.(routeName, params);
  };

  if (statsQuery.isLoading && !statsQuery.data) {
    return <LoadingSpinner fullScreen label="Loading dashboard..." variant="light" />;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            onRefresh={refreshAll}
            refreshing={statsQuery.isRefetching || ordersQuery.isRefetching}
            tintColor={vendorPalette.blue}
          />
        }
      >
        <VendorHeader
          right={
            <View style={styles.topActions}>
              <TouchableOpacity
                accessibilityLabel="Open profile settings"
                accessibilityRole="button"
                activeOpacity={0.82}
                onPress={() => rootNavigate("Settings", { screen: "ProfileSettings" })}
                style={styles.profileButton}
              >
                <View style={styles.profileDot} />
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityLabel="Open notifications"
                accessibilityRole="button"
                activeOpacity={0.82}
                onPress={() => navigation.navigate("Notifications")}
                style={styles.notificationButton}
              >
                <Ionicons color={vendorPalette.text} name="notifications-outline" size={24} />
              </TouchableOpacity>
            </View>
          }
          title="Bexiemart"
        />

        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.overviewGrid}>
          <OverviewCard
            iconColor="#00A99D"
            iconName="cube-outline"
            label="Total Products"
            tone="#E4F7F3"
            value={statsQuery.data?.totalProducts ?? 0}
          />
          <OverviewCard
            iconColor="#FF9800"
            iconName="cart-outline"
            label="Orders This Month"
            tone="#FFF3DD"
            value={statsQuery.data?.totalOrders ?? 0}
          />
          <OverviewCard
            iconColor="#49AE4E"
            iconName="wallet-outline"
            label="Earnings"
            tone="#EAF8ED"
            value={formatCurrency(statsQuery.data?.totalEarnings ?? 0)}
          />
          <OverviewCard
            iconColor="#FF3B3F"
            iconName="receipt-outline"
            label="Pending Orders"
            tone="#FCE8E8"
            value={pendingOrders}
          />
          <OverviewCard
            iconColor="#49AE4E"
            iconName="bus-outline"
            label="Delivered Orders"
            tone="#EAF8ED"
            value={deliveredOrders}
          />
          <OverviewCard
            iconColor="#BE32C7"
            iconName="close-circle-outline"
            label="Cancelled Orders"
            tone="#F8E6F8"
            value={cancelledOrders}
          />
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickGrid}>
          <QuickAction
            iconName="add-circle-outline"
            label="Add Product"
            onPress={() => rootNavigate("Products", { screen: "AddEditProduct" })}
          />
          <QuickAction
            iconName="briefcase-outline"
            label="Add Service"
            onPress={() => navigation.navigate("AddService")}
          />
          <QuickAction
            iconName="film-outline"
            label="Post a Reel"
            onPress={() => navigation.navigate("PostReel")}
          />
          <QuickAction
            iconName="cart-outline"
            label="View Orders"
            onPress={() => rootNavigate("Orders")}
          />
          <QuickAction
            iconName="document-text-outline"
            label="Request"
            onPress={() => rootNavigate("Earnings", { screen: "RequestWithdrawal" })}
          />
          <QuickAction
            iconName="bookmark-outline"
            label="Create Coupon"
            onPress={() => rootNavigate("Settings", { screen: "CouponsHome" })}
          />
          <QuickAction
            iconName="star-outline"
            label="Read Reviews"
            onPress={() => navigation.navigate("Reviews")}
          />
        </View>

        <TrendChart orders={orders} />

        <Text style={styles.sectionTitle}>Recent Activities</Text>
        {activities.length === 0 ? (
          <Text style={styles.emptyActivity}>No recent activity</Text>
        ) : null}
        {activities.map(({ title, time }) => (
          <View key={title} style={styles.activityRow}>
            <Text style={styles.activityTitle}>{title}</Text>
            <Text style={styles.activityTime}>{time}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: 120,
    backgroundColor: colors.white,
  },
  topActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },
  profileButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  profileDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#38B6A1",
  },
  notificationButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    ...typePresets.h1,
    color: vendorPalette.text,
    marginTop: spacing["2xl"],
    marginBottom: spacing.lg,
  },
  overviewGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.lg,
  },
  overviewCard: {
    width: "47%",
    minHeight: 82,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.md,
  },
  overviewLabel: {
    ...typePresets.label,
    color: vendorPalette.text,
    textAlign: "center",
    marginTop: spacing.xs,
  },
  overviewValue: {
    ...typePresets.label,
    color: vendorPalette.text,
    textAlign: "center",
  },
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 22,
    rowGap: spacing.xl,
  },
  quickAction: {
    width: 68,
    alignItems: "center",
    gap: spacing.sm,
  },
  quickActionCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: vendorPalette.blue,
  },
  quickActionText: {
    ...typePresets.labelSm,
    color: colors.black,
    textAlign: "center",
  },
  chartWrap: {
    height: 196,
    flexDirection: "row",
    marginTop: spacing["2xl"],
  },
  chartAxis: {
    width: 70,
    height: 150,
    justifyContent: "space-between",
  },
  axisText: {
    fontFamily: "Nunito_400Regular",
    fontSize: 10,
    color: vendorPalette.muted,
  },
  chartPlot: {
    flex: 1,
    height: 174,
    position: "relative",
  },
  gridLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: vendorPalette.divider,
  },
  gridColumn: {
    position: "absolute",
    top: 10,
    bottom: 20,
    width: 1,
    backgroundColor: vendorPalette.divider,
  },
  chartSegment: {
    position: "absolute",
    height: 2,
    borderRadius: radii.full,
    backgroundColor: chartPink,
  },
  chartDot: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: chartPink,
  },
  chartLabels: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  chartLabel: {
    fontFamily: "Nunito_400Regular",
    fontSize: 10,
    color: vendorPalette.muted,
  },
  activityRow: {
    minHeight: 52,
    borderTopWidth: 1,
    borderTopColor: vendorPalette.divider,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  activityTitle: {
    ...typePresets.label,
    color: colors.black,
    flex: 1,
  },
  activityTime: {
    ...typePresets.body,
    color: vendorPalette.text,
  },
  emptyActivity: {
    ...typePresets.body,
    color: vendorPalette.muted,
  },
});
