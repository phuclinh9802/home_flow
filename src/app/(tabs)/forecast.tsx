import { useTranslation } from "react-i18next";

import { ScreenPlaceholder } from "@/components/screen-placeholder";

export default function ForecastScreen() {
  const { t } = useTranslation();

  return (
    <ScreenPlaceholder
      title={t("navigation.forecast")}
      description={t("featurePlaceholders.forecastDescription")}
    />
  );
}
