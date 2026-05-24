import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { VendorHeader, vendorPalette } from "@/components/vendor/VendorUi";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  unread?: boolean;
};

export default function NotificationsScreen() {
  const notifications: NotificationItem[] = [];

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <VendorHeader showBack title="Notification" />

        {notifications.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons color={vendorPalette.tabInactive} name="notifications-outline" size={36} />
            <Text style={styles.emptyTitle}>No notifications yet</Text>
          </View>
        ) : null}

        {notifications.map((notification) => (
          <View key={notification.id} style={styles.notificationRow}>
            <View style={styles.iconWrap}>
              <Ionicons color={vendorPalette.blue} name="notifications-outline" size={18} />
            </View>
            <View style={styles.notificationCopy}>
              <View style={styles.titleRow}>
                <Text style={styles.notificationTitle}>{notification.title}</Text>
                {notification.unread ? <View style={styles.unreadDot} /> : null}
              </View>
              <Text style={styles.notificationMessage}>{notification.message}</Text>
            </View>
            <Ionicons color={colors.black} name="chevron-forward" size={24} />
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
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: 100,
    backgroundColor: colors.white,
  },
  emptyState: {
    flex: 1,
    minHeight: 520,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  emptyTitle: {
    ...typePresets.bodyLg,
    color: vendorPalette.muted,
  },
  notificationRow: {
    minHeight: 96,
    borderBottomWidth: 1,
    borderBottomColor: vendorPalette.divider,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EEF5FF",
  },
  notificationCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  notificationTitle: {
    ...typePresets.label,
    color: colors.black,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#18C3A5",
  },
  notificationMessage: {
    ...typePresets.body,
    color: vendorPalette.muted,
  },
});
