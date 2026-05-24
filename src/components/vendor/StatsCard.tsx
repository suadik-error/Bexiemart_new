import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors, radii, shadows } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";

type StatsCardProps = {
  title: string;
  value: string | number;
  icon: ReactNode;
  color?: string;
};

export default function StatsCard({
  title,
  value,
  icon,
  color = colors.primary,
}: StatsCardProps) {
  return (
    <View style={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: `${color}14` }]}>
        {icon}
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 150,
    backgroundColor: colors.white,
    borderRadius: radii.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
    ...shadows.md,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: radii.full,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  title: {
    ...typePresets.bodySm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  value: {
    ...typePresets.h3,
    color: colors.text,
  },
});
