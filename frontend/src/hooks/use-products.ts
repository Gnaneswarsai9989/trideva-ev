import { useQuery } from "@tanstack/react-query";
import { api, bootData } from "@/lib/api";
import type { Product } from "@/lib/types";

export const usePublicProducts = () =>
  useQuery({
    queryKey: ["public-products"],
    queryFn: () => api<{ products: Product[] }>("/products").then((r) => r.products),
    staleTime: 60_000,
    initialData: bootData.products as Product[] | undefined,
  });
