
import { View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { Separator } from "@/components/ui/separator";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type TransactionDeleteActionProps = {
    isDeleting: boolean;
    error: string | null;
    onDelete: () => void;
};

export function TransactionDeleteAction({
    isDeleting,
    error,
    onDelete,
}: TransactionDeleteActionProps) {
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
                    {error}
                </AppText>
            ) : null}

            <AppButton
                label="Delete transaction"
                loadingLabel="Deleting transaction..."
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
                Permanently remove this financial record.
            </AppText>
        </View>
    );
}
