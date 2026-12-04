import { useI18n } from "@/i18n";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, bootData } from "@/lib/api";
import { defaultSettings, type ContentType, type ContentMap, type SiteSettings } from "@/lib/site";

/** Website settings from the admin panel; built-in defaults until they load. */
export function useSettings(): SiteSettings {
  const { data } = useQuery({
    queryKey: ["settings"],
    queryFn: () => api<{ settings: Partial<SiteSettings> }>("/settings").then((r) => r.settings),
    staleTime: 60_000,
    initialData: bootData.settings as Partial<SiteSettings> | undefined,
  });
  return { ...defaultSettings, ...data };
}

export const useContent = <T extends ContentType>(type: T) =>
  useQuery({
    queryKey: ["content", type],
    queryFn: () => api<{ items: ContentMap[T][] }>(`/content/${type}`).then((r) => r.items),
    staleTime: 60_000,
    initialData: (type === "faqs" ? bootData.faqs : undefined) as ContentMap[T][] | undefined,
  });

export function usePageTitle(title?: string) {
  const { t } = useI18n();
  useEffect(() => {
    document.title = title ? `${t(title)} | Trideva EV Industries` : `Trideva EV Industries | ${t("Electric Scooters")}`;
  }, [title, t]);
}
