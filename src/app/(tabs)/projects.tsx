import { useTranslation } from "react-i18next";

import { ScreenPlaceholder } from "@/components/screen-placeholder";

export default function ProjectsScreen() {
  const { t } = useTranslation();

  return (
    <ScreenPlaceholder
      title={t("navigation.projects")}
      description={t("featurePlaceholders.projectsDescription")}
    />
  );
}
