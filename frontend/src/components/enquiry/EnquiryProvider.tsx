import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { EnquiryType, Product } from "@/lib/types";
import EnquiryDialog from "./EnquiryDialog";

export type EnquiryIntent = {
  type: EnquiryType;
  product?: Pick<Product, "_id" | "name" | "image" | "alt"> | null;
  color?: string;
  title?: string;
};

type Ctx = { openEnquiry: (intent?: Partial<EnquiryIntent>) => void };
const EnquiryContext = createContext<Ctx | null>(null);

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [intent, setIntent] = useState<EnquiryIntent>({ type: "general" });

  const openEnquiry = useCallback((i: Partial<EnquiryIntent> = {}) => {
    setIntent({ type: i.product ? "product" : "general", ...i });
    setOpen(true);
  }, []);

  const value = useMemo(() => ({ openEnquiry }), [openEnquiry]);

  return (
    <EnquiryContext.Provider value={value}>
      {children}
      <EnquiryDialog open={open} onOpenChange={setOpen} intent={intent} />
    </EnquiryContext.Provider>
  );
}

export function useEnquiry() {
  const ctx = useContext(EnquiryContext);
  if (!ctx) throw new Error("useEnquiry must be used inside <EnquiryProvider>");
  return ctx;
}
