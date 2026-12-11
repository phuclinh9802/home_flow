
import type { ComponentProps } from "react";

import type { AppIcon } from "@/components/ui/app-icon";
import type { Category } from "@/domain/models/category";

type IconName =
  ComponentProps<typeof AppIcon>["name"];

const CATEGORY_ICONS: Readonly<
  Partial<Record<string, IconName>>
> = {
  "mortgage-interest": "house.fill",
  electricity: "bolt.fill",
  water: "drop.fill",
  "natural-gas": "flame.fill",
  internet: "wifi",
  "home-security": "shield.fill",
  "home-maintenance": "wrench.fill",
  "lawn-care": "leaf.fill",
  "pest-control": "shield.fill",
  "home-improvements": "hammer.fill",
  "property-taxes": "doc.text.fill",
  "home-insurance": "shield.fill",
  "hoa-fees": "house.fill",
  miscellaneous: "ellipsis.circle",
  "rental-income": "house.fill",
  "utility-reimbursement": "arrow.down.left",
  "mortgage-principal": "house.fill",
  "mortgage-escrow": "wallet.pass.fill",
};

export function getCategoryIcon(
  category: Category,
): IconName {
  const icon = CATEGORY_ICONS[category.id];

  if (icon !== undefined) {
    return icon;
  }

  switch (category.kind) {
    case "income":
    case "reimbursement":
      return "arrow.down.left";

    case "principal":
    case "escrow":
      return "wallet.pass.fill";

    case "expense":
      return "arrow.up.right";
  }
}
