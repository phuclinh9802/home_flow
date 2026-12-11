import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import type { Category } from "@/domain/models/category";
import type { Transaction } from "@/domain/models/transaction";

import { useAppServices } from "@/hooks/use-app-services";

export type TransactionDetail = {
    transaction: Transaction;
    category: Category;
};

export type TransactionDetailState =
    | { status: "idle" }
    | { status: "loading" }
    | {
        status: "ready";
        data: TransactionDetail;
    }
    | { status: "not-found" }
    | {
        status: "error";
        message: string;
    };

type TransactionDetailResult = {
    propertyId: string;
    transactionId: string;
    revision: number;
    state: TransactionDetailState;
};

export function useTransactionDetail(
    propertyId: string | null,
    transactionId: string | null,
) {
    const { transactionService } = useAppServices();

    const [result, setResult] =
        useState<TransactionDetailResult | null>(null);

    const [revision, setRevision] = useState(0);

    const refresh = useCallback(() => {
        setRevision((current) => current + 1);
    }, []);

    useFocusEffect(
        useCallback(() => {
            if (!propertyId || !transactionId) {
                return;
            }

            let isActive = true;

            const currentPropertyId = propertyId;
            const currentTransactionId = transactionId;

            function publish(
                state: TransactionDetailState,
            ): void {
                if (!isActive) {
                    return;
                }

                setResult({
                    propertyId: currentPropertyId,
                    transactionId: currentTransactionId,
                    revision,
                    state,
                });
            }

            async function loadTransaction(): Promise<void> {
                publish({ status: "loading" });

                try {
                    const transaction =
                        await transactionService.getTransaction(
                            currentPropertyId,
                            currentTransactionId,
                        );

                    if (!isActive) {
                        return;
                    }

                    if (!transaction) {
                        publish({ status: "not-found" });
                        return;
                    }

                    const categories =
                        await transactionService.getCategories();

                    if (!isActive) {
                        return;
                    }

                    const category = categories.find(
                        (item) =>
                            item.id === transaction.categoryId,
                    );

                    if (!category) {
                        throw new Error(
                            "Transaction category not found.",
                        );
                    }

                    publish({
                        status: "ready",
                        data: {
                            transaction,
                            category,
                        },
                    });
                } catch (error) {
                    if (!isActive) {
                        return;
                    }

                    if (__DEV__) {
                        console.warn(
                            "[HomeFlow] Transaction detail load failed",
                            error,
                        );
                    }

                    publish({
                        status: "error",
                        message:
                            "Unable to load transaction details.",
                    });
                }
            }

            void loadTransaction();

            return () => {
                isActive = false;
            };
        }, [
            propertyId,
            transactionId,
            transactionService,
            revision,
        ]),
    );

    let state: TransactionDetailState;

    if (!propertyId || !transactionId) {
        state = { status: "idle" };
    } else if (
        !result ||
        result.propertyId !== propertyId ||
        result.transactionId !== transactionId ||
        result.revision !== revision
    ) {
        state = { status: "loading" };
    } else {
        state = result.state;
    }

    return {
        state,
        refresh,
    };
}