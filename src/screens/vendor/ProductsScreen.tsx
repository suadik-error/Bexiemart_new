import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useMemo, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { VendorSearchBar, vendorPalette } from "@/components/vendor/VendorUi";
import { useVendorProducts } from "@/hooks/useVendor";
import type { ProductsStackParamList } from "@/navigation/vendorTypes";
import { colors, radii, shadows } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";
import type { Product } from "@/types";
import { formatCurrency } from "@/utils/format";

function getPrimaryImage(product: Product) {
  return (
    product.imageUrl ??
    product.images?.[0] ??
    product.imageUrls?.[0] ??
    product.gallery?.[0]?.url
  );
}

export default function ProductsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<ProductsStackParamList>>();
  const [query, setQuery] = useState("");
  const productsQuery = useVendorProducts();

  const products = useMemo(() => {
    const source = productsQuery.data ?? [];
    const value = query.trim().toLowerCase();
    if (!value) return source;
    return source.filter((product) =>
      [product.name, product.description ?? "", product.category?.name ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(value),
    );
  }, [productsQuery.data, query]);

  if (productsQuery.isLoading && !productsQuery.data) {
    return <LoadingSpinner fullScreen label="Loading products..." variant="light" />;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        contentContainerStyle={styles.content}
        data={products}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No products yet.</Text>
          </View>
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <VendorSearchBar
              onChangeText={setQuery}
              onRightPress={() => navigation.navigate("AddEditProduct")}
              placeholder="Search Product"
              rightIcon="add-circle-outline"
              value={query}
            />
            <Text style={styles.title}>Products</Text>
          </View>
        }
        refreshControl={
          <RefreshControl
            onRefresh={() => {
              void productsQuery.refetch();
            }}
            refreshing={productsQuery.isRefetching}
            tintColor={vendorPalette.blue}
          />
        }
        renderItem={({ item }) => {
          const quantity = item.quantity ?? 0;
          const inStock = quantity > 0;
          const imageUri = getPrimaryImage(item);
          return (
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => navigation.navigate("AddEditProduct", { productId: item.id })}
              style={styles.row}
            >
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.productImage} />
              ) : (
                <View style={[styles.productImage, styles.imagePlaceholder]}>
                  <Ionicons color="#CFCFCF" name="image-outline" size={24} />
                </View>
              )}
              <View style={styles.rowBody}>
                <Text numberOfLines={1} style={styles.productName}>{item.name}</Text>
                <Text numberOfLines={1} style={styles.productCopy}>
                  {item.description || item.category?.name || "No description"}
                </Text>
                <Text style={styles.price}>{formatCurrency(item.price)}</Text>
                <View style={styles.stockRow}>
                  <View
                    style={[
                      styles.stockDot,
                      { backgroundColor: inStock ? vendorPalette.blue : "#E6536A" },
                    ]}
                  />
                  <Text style={styles.stockText}>{inStock ? "In Stock" : "Out of Stock"}</Text>
                </View>
              </View>
              <Ionicons color={colors.black} name="pencil" size={18} />
            </TouchableOpacity>
          );
        }}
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
    marginBottom: spacing.xl,
  },
  title: {
    ...typePresets.h1,
    color: vendorPalette.text,
  },
  row: {
    minHeight: 104,
    borderBottomWidth: 1,
    borderBottomColor: vendorPalette.divider,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  productImage: {
    width: 84,
    height: 84,
    borderRadius: 6,
    backgroundColor: vendorPalette.input,
    ...shadows.sm,
  },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  rowBody: {
    flex: 1,
  },
  productName: {
    ...typePresets.h4,
    color: vendorPalette.text,
  },
  productCopy: {
    ...typePresets.caption,
    color: colors.black,
  },
  price: {
    ...typePresets.h5,
    color: vendorPalette.text,
    marginTop: 2,
  },
  stockRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  stockDot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
  stockText: {
    ...typePresets.caption,
    color: "#A8A8A8",
  },
  empty: {
    minHeight: 420,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    ...typePresets.bodyLg,
    color: vendorPalette.muted,
  },
});
