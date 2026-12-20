import { useTranslation } from "react-i18next";

import { ScreenPlaceholder } from "@/components/screen-placeholder";

export default function ServicesScreen() {
  const { t } = useTranslation();

  return (
    <ScreenPlaceholder
      title={t("navigation.services")}
      description={t("featurePlaceholders.servicesDescription")}
    />
  );
}
