import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { Separator } from "@/components/ui/separator";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import type { TransactionDeleteErrorKey } from "../utils/transaction-delete-error";

type TransactionDeleteActionProps = {
  isDeleting: boolean;
  error: TransactionDeleteErrorKey | null;
  onDelete: () => void;
};

export function TransactionDeleteAction({
  isDeleting,
  error,
  onDelete,
}: TransactionDeleteActionProps) {
  const { t } = useTranslation();
  const { spacing } = useHomeFlowTheme();

  return (
    <View
      style={{
        gap: spacing.md,
        paddingTop: spacing.sm,
        paddingBottom: spacing.lg,
      }}
    >
      <Separator />

      {error ? (
        <AppText
          variant="bodySmall"
          tone="error"
          accessibilityLiveRegion="polite"
          style={{
            textAlign: "center",
          }}
        >
          {t(error)}
        </AppText>
      ) : null}

      <AppButton
        label={t("transactionDelete.title")}
        loadingLabel={t("transactionDelete.deleting")}
        variant="destructive"
        shape="pill"
        size="medium"
        loading={isDeleting}
        disabled={isDeleting}
        onPress={onDelete}
      />

      <AppText
        variant="caption"
        tone="textTertiary"
        style={{
          textAlign: "center",
        }}
      >
        {t("transactionDelete.description")}
      </AppText>
    </View>
  );
}
