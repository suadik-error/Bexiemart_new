import { FlatList, RefreshControl, View } from "react-native";

import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import ProductCard from "@/components/product/ProductCard";
import type { Product } from "@/types";

type ProductGridProps = {
  products: Product[];
  onProductPress?: (product: Product) => void;
  onEndReached?: () => void;
  loading?: boolean;
  emptyMessage?: string;
  refreshing?: boolean;
  onRefresh?: () => void;
  showVendorMeta?: boolean;
};

export default function ProductGrid({
  products,
  onProductPress,
  onEndReached,
  loading = false,
  emptyMessage = "No products yet.",
  refreshing = false,
  onRefresh,
  showVendorMeta = false,
}: ProductGridProps) {
  if (!products.length) {
    return (
      <EmptyState
        icon="storefront-outline"
        subtitle={emptyMessage}
        title="No products yet"
      />
    );
  }

  return (
    <FlatList
      data={products}
      keyExtractor={(item) => item.id}
      numColumns={2}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.4}
      columnWrapperStyle={{ gap: 12 }}
      contentContainerStyle={{ padding: 16, gap: 12 }}
      refreshControl={
        onRefresh ? (
          <RefreshControl onRefresh={onRefresh} refreshing={refreshing} />
        ) : undefined
      }
      ListFooterComponent={loading ? <LoadingSpinner label="Loading more..." size="small" /> : null}
      renderItem={({ item }) => (
        <View style={{ flex: 1 }}>
          <ProductCard
            onPress={onProductPress}
            product={item}
            showVendorMeta={showVendorMeta}
          />
        </View>
      )}
    />
  );
}
