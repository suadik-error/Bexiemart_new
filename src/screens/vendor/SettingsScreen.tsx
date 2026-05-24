import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";

import { VendorButton, VendorHeader, vendorPalette } from "@/components/vendor/VendorUi";
import type { SettingsStackParamList } from "@/navigation/vendorTypes";
import { useAuthStore } from "@/stores/authStore";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";

const rows: {
  label: string;
  route?: keyof SettingsStackParamList;
}[] = [
  { label: "Profile Settings", route: "ProfileSettings" },
  { label: "Change Password", route: "ChangePassword" },
  { label: "Shop Information", route: "ShopInformation" },
  { label: "Coupons", route: "CouponsHome" },
  { label: "Payment Methods", route: "PaymentMethods" },
  { label: "Notifications Settings", route: "NotificationSettings" },
  { label: "FAQ and Contact Support", route: "FAQSupport" },
  { label: "Terms and Conditions", route: "TermsAndConditions" },
  { label: "Privacy Policy", route: "PrivacyPolicy" },
  { label: "About Bexiemart", route: "AboutBexiemart" },
];

export default function SettingsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<SettingsStackParamList>>();
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const setRole = useAuthStore((state) => state.setRole);
  const [logoutOpen, setLogoutOpen] = useState(false);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <VendorHeader
          right={
            <TouchableOpacity
              activeOpacity={0.86}
              onPress={() => setRole("customer")}
              style={styles.switchRole}
            >
              <Text style={styles.switchRoleText}>Switch Role</Text>
              <Ionicons color={colors.white} name="chevron-down" size={20} />
            </TouchableOpacity>
          }
          title="Settings"
        />
        <View style={styles.rows}>
          {rows.map((row) => (
            <TouchableOpacity
              key={row.label}
              activeOpacity={0.82}
              onPress={() => {
                if (row.route) {
                  navigation.navigate(row.route as never);
                }
              }}
              style={styles.row}
            >
              <Text style={styles.rowText}>{row.label}</Text>
              <Ionicons color={colors.black} name="chevron-forward" size={26} />
            </TouchableOpacity>
          ))}
          <TouchableOpacity activeOpacity={0.82} onPress={() => setLogoutOpen(true)} style={styles.logoutRow}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal animationType="fade" transparent visible={logoutOpen}>
        <Pressable onPress={() => setLogoutOpen(false)} style={styles.logoutBackdrop}>
          <Pressable style={styles.logoutCard}>
            <View style={styles.alertBubble}>
              <Ionicons color="#DF7474" name="alert-circle" size={24} />
            </View>
            <Text style={styles.logoutTitle}>Are you sure you want to logout</Text>
            <View style={styles.logoutActions}>
              <VendorButton
                onPress={() => setLogoutOpen(false)}
                style={styles.logoutButton}
                title="No"
                variant="dark"
              />
              <VendorButton
                onPress={() => {
                  setLogoutOpen(false);
                  void clearAuth();
                }}
                style={styles.logoutButton}
                title="Yes"
                variant="danger"
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
    paddingTop: spacing["4xl"],
    paddingBottom: 110,
    backgroundColor: colors.white,
  },
  switchRole: {
    height: 36,
    borderRadius: 18,
    backgroundColor: vendorPalette.blue,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  switchRoleText: {
    ...typePresets.body,
    color: colors.white,
  },
  rows: {
    marginTop: spacing.lg,
  },
  row: {
    minHeight: 64,
    borderBottomWidth: 1,
    borderBottomColor: vendorPalette.divider,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowText: {
    ...typePresets.bodyLg,
    color: colors.black,
  },
  logoutRow: {
    minHeight: 56,
    justifyContent: "center",
  },
  logoutText: {
    ...typePresets.caption,
    color: "#B04A4A",
  },
  logoutBackdrop: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    backgroundColor: "rgba(0,0,0,0.72)",
  },
  logoutCard: {
    minHeight: 188,
    borderRadius: 14,
    alignItems: "center",
    paddingHorizontal: spacing["3xl"],
    paddingTop: spacing["4xl"],
    paddingBottom: spacing["2xl"],
    backgroundColor: colors.white,
  },
  alertBubble: {
    position: "absolute",
    top: -40,
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  logoutTitle: {
    ...typePresets.h3,
    color: vendorPalette.text,
    textAlign: "center",
  },
  logoutActions: {
    flexDirection: "row",
    gap: spacing.lg,
    marginTop: spacing["2xl"],
  },
  logoutButton: {
    flex: 1,
    minHeight: 40,
  },
});
