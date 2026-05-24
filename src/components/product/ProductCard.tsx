import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radii, shadows } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";
import { formatCurrency } from "@/utils/format";
import type { Product } from "@/types";

type ProductCardProps = {
  product: Product;
  variant?: "grid" | "compact";
  showVendorMeta?: boolean;
  onPress?: (product: Product) => void;
};

function getPrimaryImage(product: Product) {
  return (
    product.imageUrl ??
    product.images?.[0] ??
    product.imageUrls?.[0] ??
    product.gallery?.[0]?.url
  );
}

function getDiscountText(product: Product) {
  if (!product.discountAmount || !product.discountType || product.discountType === "none") {
    return null;
  }

  return product.discountType === "percentage"
    ? `${product.discountAmount}% OFF`
    : `${formatCurrency(product.discountAmount)} OFF`;
}

export default function ProductCard({
  product,
  variant = "grid",
  showVendorMeta = false,
  onPress,
}: ProductCardProps) {
  const imageUri = getPrimaryImage(product);
  const discountText = getDiscountText(product);
  const quantity = product.quantity ?? 0;
  const isOutOfStock = quantity <= 0;
  const statusText = product.status ?? "active";

  if (variant === "compact") {
    return (
      <Pressable onPress={() => onPress?.(product)} style={styles.compactCard}>
        <View style={styles.compactImageWrap}>
          {imageUri ? (
            <Image contentFit="cover" source={{ uri: imageUri }} style={styles.compactImage} />
          ) : (
            <View style={styles.imageFallback}>
              <Ionicons color={colors.textLight} name="image-outline" size={24} />
            </View>
          )}
        </View>

        <View style={styles.compactContent}>
          <Text numberOfLines={2} style={styles.name}>
            {product.name}
          </Text>
          <Text style={styles.price}>{formatCurrency(product.price)}</Text>

          {showVendorMeta ? (
            <View style={styles.metaRow}>
              <View
                style={[
                  styles.stockPill,
                  {
                    backgroundColor: isOutOfStock
                      ? colors.errorSoft
                      : colors.successSoft,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.stockText,
                    {
                      color: isOutOfStock
                        ? colors.errorDark
                        : colors.successDark,
                    },
                  ]}
                >
                  {isOutOfStock ? "Out of Stock" : `In Stock: ${quantity}`}
                </Text>
              </View>
              <View style={styles.statusPill}>
                <Text style={styles.statusText}>{statusText}</Text>
              </View>
            </View>
          ) : null}
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable onPress={() => onPress?.(product)} style={styles.gridCard}>
      <View style={styles.gridImageWrap}>
        {imageUri ? (
          <Image contentFit="cover" source={{ uri: imageUri }} style={styles.gridImage} />
        ) : (
          <View style={styles.imageFallback}>
            <Ionicons color={colors.textLight} name="image-outline" size={28} />
          </View>
        )}

        {discountText ? (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{discountText}</Text>
          </View>
        ) : null}

        <View style={styles.favoriteIcon}>
          <Ionicons
            color={product.isFavorite ? colors.error : colors.white}
            name={product.isFavorite ? "heart" : "heart-outline"}
            size={16}
          />
        </View>

        {isOutOfStock ? (
          <View style={styles.outOfStockOverlay}>
            <Text style={styles.outOfStockText}>Out of stock</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.gridContent}>
        <Text numberOfLines={2} style={styles.name}>
          {product.name}
        </Text>
        <Text style={styles.price}>{formatCurrency(product.price)}</Text>

        {(product.rating ?? 0) > 0 ? (
          <View style={styles.ratingRow}>
            <Ionicons color={colors.warning} name="star" size={14} />
            <Text style={styles.ratingText}>{product.rating?.toFixed(1)}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gridCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radii["2xl"],
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: "hidden",
    ...shadows.sm,
  },
  gridImageWrap: {
    position: "relative",
    width: "100%",
    aspectRatio: 1,
    backgroundColor: colors.surfaceDark,
  },
  gridImage: {
    width: "100%",
    height: "100%",
  },
  imageFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  discountBadge: {
    position: "absolute",
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.error,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  discountText: {
    ...typePresets.caption,
    color: colors.white,
  },
  favoriteIcon: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
    width: 28,
    height: 28,
    borderRadius: radii.full,
    backgroundColor: "rgba(17, 19, 34, 0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(17, 19, 34, 0.42)",
    alignItems: "center",
    justifyContent: "center",
  },
  outOfStockText: {
    ...typePresets.label,
    color: colors.white,
  },
  gridContent: {
    padding: spacing.md,
    gap: spacing.xs,
  },
  compactCard: {
    flexDirection: "row",
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radii["2xl"],
    borderWidth: 1,
    borderColor: colors.borderLight,
    padding: spacing.md,
    ...shadows.sm,
  },
  compactImageWrap: {
    width: 80,
    height: 80,
    borderRadius: radii.xl,
    overflow: "hidden",
    backgroundColor: colors.surfaceDark,
  },
  compactImage: {
    width: "100%",
    height: "100%",
  },
  compactContent: {
    flex: 1,
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  name: {
    ...typePresets.label,
    color: colors.text,
  },
  price: {
    ...typePresets.priceSm,
    color: colors.primary,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  stockPill: {
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  stockText: {
    ...typePresets.caption,
  },
  statusPill: {
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.primarySoft,
  },
  statusText: {
    ...typePresets.caption,
    color: colors.primary,
    textTransform: "capitalize",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  ratingText: {
    ...typePresets.caption,
    color: colors.textSecondary,
  },
});
