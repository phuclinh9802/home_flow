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

import {
    TransactionDetailView,
} from "@/features/finance/components/transaction-detail-view";

import {
    useTransactionDetail,
} from "@/features/finance/hooks/use-transaction-detail";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";

export default function TransactionDetailScreen() {
    const router = useRouter();

    const { id } = useLocalSearchParams<{
        id?: string | string[];
    }>();

    const { colors, spacing } = useHomeFlowTheme();

    const { state: propertyState } = useProperty();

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
        } else {
            router.replace("/money");
        }
    }

    function handleEdit(): void {
        if (!transactionId || state.status !== "ready") {
            return;
        }

        router.push({
            pathname: "/transaction/edit/[id]",
            params: {
                id: transactionId,
            },
        });
    }

    if (
        property &&
        transactionId &&
        state.status === "ready"
    ) {
        return (
            <Screen layout="stack">
                <TransactionDetailView
                    detail={state.data}
                    propertyName={property.name}
                    onClose={handleClose}
                    onEdit={handleEdit}
                />
            </Screen>
        );
    }

    return (
        <Screen layout="stack">
            <View style={{ gap: spacing.section }}>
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
                        onAction={() => router.replace("/")}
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