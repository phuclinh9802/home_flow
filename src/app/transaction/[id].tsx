
import { useRef } from "react";

import {
    Stack,
    useLocalSearchParams,
    useRouter,
} from "expo-router";

import {
    ActivityIndicator,
    Alert,
    View,
} from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";

import { formatMoney } from "@/domain/value-objects/money";

import {
    TransactionDetailView,
} from "@/features/finance/components/transaction-detail-view";

import {
    useTransactionDetail,
} from "@/features/finance/hooks/use-transaction-detail";

import {
    useDeleteTransaction,
} from "@/features/finance/hooks/use-delete-transaction";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";
import { useToast } from "@/hooks/use-toast";

export default function TransactionDetailScreen() {
    const { id } = useLocalSearchParams<{
        id?: string | string[];
    }>();

    const transactionId =
        typeof id === "string" && id.trim()
            ? id
            : null;

    return (
        <TransactionDetailContent
            key={transactionId ?? "unavailable"}
            transactionId={transactionId}
        />
    );
}

type TransactionDetailContentProps = {
    transactionId: string | null;
};

function TransactionDetailContent({
    transactionId,
}: TransactionDetailContentProps) {
    const router = useRouter();
    const toast = useToast();

    const { colors, spacing } =
        useHomeFlowTheme();

    const { state: propertyState } =
        useProperty();

    const property =
        propertyState.status === "ready"
            ? propertyState.property
            : null;

    const { state, refresh } =
        useTransactionDetail(
            property?.id ?? null,
            transactionId,
        );

    const {
        isDeleting,
        deleteError,
        clearDeleteError,
        deleteTransaction,
    } = useDeleteTransaction(
        property?.id ?? null,
        transactionId,
    );

    const confirmationLock = useRef(false);
    const actionLock = useRef(false);

    function navigateBack(): void {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace("/money");
        }
    }

    function handleClose(): void {
        if (
            actionLock.current ||
            confirmationLock.current
        ) {
            return;
        }

        navigateBack();
    }

    function handleEdit(): void {
        if (
            !transactionId ||
            state.status !== "ready" ||
            actionLock.current ||
            confirmationLock.current
        ) {
            return;
        }

        router.push({
            pathname: "/transaction/edit/[id]",
            params: {
                id: transactionId,
            },
        });
    }

    async function handleDelete(): Promise<void> {
        if (
            actionLock.current ||
            state.status !== "ready" ||
            !property
        ) {
            return;
        }

        actionLock.current = true;

        const description =
            state.data.transaction.description;

        const amount = formatMoney(
            state.data.transaction.amount,
        );

        const deleted =
            await deleteTransaction();

        if (!deleted) {
            actionLock.current = false;
            return;
        }

        navigateBack();

        toast.showToast({
            title: "Transaction deleted",
            message: `${amount} · ${description}`,
            tone: "success",
            duration: 3000,
        });
    }

    function handleConfirmDelete(): void {
        if (
            state.status !== "ready" ||
            !property ||
            actionLock.current ||
            confirmationLock.current
        ) {
            return;
        }

        clearDeleteError();

        const transaction =
            state.data.transaction;

        const amount = formatMoney(
            transaction.amount,
        );

        confirmationLock.current = true;

        Alert.alert(
            "Delete transaction?",
            `${transaction.description} · ${amount}\n\n` +
                "This transaction will be permanently removed " +
                "and your financial totals will be updated. " +
                "This action cannot be undone.",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                    onPress: () => {
                        confirmationLock.current = false;
                    },
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => {
                        confirmationLock.current = false;
                        void handleDelete();
                    },
                },
            ],
            {
                cancelable: false,
            },
        );
    }

    return (
        <>
            <Stack.Screen
                options={{
                    gestureEnabled: !isDeleting,
                }}
            />

            {property &&
            transactionId &&
            state.status === "ready" ? (
                <Screen layout="stack">
                    <TransactionDetailView
                        detail={state.data}
                        propertyName={property.name}
                        isDeleting={isDeleting}
                        deleteError={deleteError}
                        onClose={handleClose}
                        onEdit={handleEdit}
                        onDelete={handleConfirmDelete}
                    />
                </Screen>
            ) : (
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
                                disabled={isDeleting}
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
            )}
        </>
    );
}
