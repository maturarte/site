import type { ReactNode } from "react";
import { MolduraDoSite } from "@/ui/comum/MolduraDoSite";

export default function LayoutDoSite({ children }: { children: ReactNode }) {
  return <MolduraDoSite>{children}</MolduraDoSite>;
}
