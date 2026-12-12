
import { View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { Separator } from "@/components/ui/separator";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import type {
    TransactionDetail,
} from "../hooks/use-transaction-detail";

import {
    TransactionDetailHero,
} from "./transaction-detail-hero";

import {
    TransactionDetailInformation,
} from "./transaction-detail-information";

import {
    TransactionDeleteAction,
} from "./transaction-delete-action";

type TransactionDetailViewProps = {
    detail: TransactionDetail;
    propertyName: string;
    isDeleting: boolean;
    deleteError: string | null;
    onClose: () => void;
    onEdit: () => void;
    onDelete: () => void;
};

export function TransactionDetailView({
    detail,
    propertyName,
    isDeleting,
    deleteError,
    onClose,
    onEdit,
    onDelete,
}: TransactionDetailViewProps) {
    const { spacing } = useHomeFlowTheme();

    return (
        <View style={{ gap: spacing.lg }}>
            <View
                style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: spacing.md,
                }}
            >
                <AppButton
                    label="Back"
                    variant="ghost"
                    size="small"
                    disabled={isDeleting}
                    onPress={onClose}
                />

                <AppText
                    variant="overline"
                    tone="textSecondary"
                    style={{
                        flex: 1,
                        textAlign: "center",
                    }}
                >
                    Transaction details
                </AppText>

                <AppButton
                    label="Edit"
                    variant="ghost"
                    size="small"
                    disabled={isDeleting}
                    onPress={onEdit}
                />
            </View>

            <TransactionDetailHero
                detail={detail}
            />

            <Separator />

            <TransactionDetailInformation
                detail={detail}
                propertyName={propertyName}
            />

            <TransactionDeleteAction
                isDeleting={isDeleting}
                error={deleteError}
                onDelete={onDelete}
            />
        </View>
    );
}
