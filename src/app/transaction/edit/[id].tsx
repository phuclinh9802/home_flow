
import {
    useLocalSearchParams,
    useRouter,
} from "expo-router";

import {
    ActivityIndicator,
    View,
} from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";

import type { Transaction } from "@/domain/models/transaction";
import { formatMoney } from "@/domain/value-objects/money";

import { TransactionForm } from "@/features/finance/components/transaction-form";

import {
    useTransactionDetail,
} from "@/features/finance/hooks/use-transaction-detail";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";
import { useToast } from "@/hooks/use-toast";

export default function EditTransactionScreen() {
    const router = useRouter();

    const { id } = useLocalSearchParams<{
        id?: string | string[];
    }>();

    const { colors, spacing } =
        useHomeFlowTheme();

    const { state: propertyState } =
        useProperty();

    const toast = useToast();

    const property =
        propertyState.status === "ready"
            ? propertyState.property
            : null;

    const transactionId =
        typeof id === "string" && id.trim()
            ? id
            : null;

    const { state, refresh } =
        useTransactionDetail(
            property?.id ?? null,
            transactionId,
        );

    function handleClose(): void {
        if (router.canGoBack()) {
            router.back();
        } else if (transactionId) {
            router.replace({
                pathname: "/transaction/[id]",
                params: {
                    id: transactionId,
                },
            });
        } else {
            router.replace("/money");
        }
    }

    function handleSaved(
        transaction: Transaction,
    ): void {
        handleClose();

        toast.showToast({
            title: "Transaction updated",
            message:
                `${formatMoney(transaction.amount)} · ` +
                transaction.description,
            tone: "success",
            duration: 3000,
        });
    }

    if (
        property &&
        transactionId &&
        state.status === "ready"
    ) {
        return (
            <TransactionForm
                key={`${property.id}:${transactionId}`}
                mode="edit"
                propertyId={property.id}
                transaction={state.data.transaction}
                category={state.data.category}
                onCancel={handleClose}
                onSaved={handleSaved}
            />
        );
    }

    return (
        <Screen layout="stack">
            <View
                style={{
                    gap: spacing.section,
                }}
            >
                <View
                    style={{
                        alignItems: "flex-start",
                    }}
                >
                    <AppButton
                        label="Back"
                        variant="ghost"
                        size="small"
                        onPress={handleClose}
                    />
                </View>

                {propertyState.status === "loading" ? (
                    <ActivityIndicator
                        color={colors.primaryLight}
                    />
                ) : !property ? (
                    <EmptyState
                        icon="house"
                        title="Property unavailable"
                        description="Your property could not be loaded."
                        actionLabel="Return home"
                        onAction={() =>
                            router.replace("/")
                        }
                    />
                ) : !transactionId ||
                    state.status === "not-found" ? (
                    <EmptyState
                        icon="doc.text"
                        title="Transaction not found"
                        description="This transaction may no longer exist or may not belong to your property."
                        actionLabel="Go back"
                        onAction={handleClose}
                    />
                ) : state.status === "error" ? (
                    <EmptyState
                        icon="exclamationmark.circle"
                        title="Unable to load transaction"
                        description={state.message}
                        actionLabel="Try again"
                        onAction={refresh}
                    />
                ) : (
                    <View
                        style={{
                            alignItems: "center",
                            gap: spacing.md,
                            paddingVertical: spacing.xl,
                        }}
                    >
                        <ActivityIndicator
                            color={colors.primaryLight}
                        />

                        <AppText
                            variant="bodySmall"
                            tone="textSecondary"
                        >
                            Loading transaction...
                        </AppText>
                    </View>
                )}
            </View>
        </Screen>
    );
}
