
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import type { Category } from "@/domain/models/category";
import type { Transaction } from "@/domain/models/transaction";

import { useAppServices } from "@/hooks/use-app-services";

import {
    createEditTransactionForm,
    createInitialTransactionForm,
    hasTransactionFormChanges,
    toCreateTransactionInput,
    validateTransactionForm,
    type TransactionFormValues,
} from "../utils/transaction-form";

import {
    getCategoriesForTransactionKind,
    type TransactionKind,
} from "../utils/transaction-kind";

export type TransactionFormOptions =
    | {
        mode: "create";
        propertyId: string;
    }
    | {
        mode: "edit";
        propertyId: string;
        transaction: Transaction;
        category: Category;
    };

type CategoryState =
    | { status: "loading" }
    | { status: "ready"; categories: Category[] }
    | { status: "error"; message: string };

type EditableField = Exclude<
    keyof TransactionFormValues,
    "kind"
>;

export function useTransactionForm(
    options: TransactionFormOptions,
) {
    const { transactionService } =
        useAppServices();

    const [initialValues] =
        useState<TransactionFormValues>(() => {
            if (options.mode === "edit") {
                return createEditTransactionForm(
                    options.transaction,
                    options.category,
                );
            }

            return createInitialTransactionForm();
        });

    const [values, setValues] =
        useState<TransactionFormValues>(
            initialValues,
        );

    const [categoryState, setCategoryState] =
        useState<CategoryState>({
            status: "loading",
        });

    const [categoryRevision, setCategoryRevision] =
        useState(0);

    const [isSaving, setIsSaving] =
        useState(false);

    const [saveError, setSaveError] =
        useState<string | null>(null);

    const [hasAttemptedSubmit, setHasAttemptedSubmit] =
        useState(false);

    const submissionLock = useRef(false);
    const hasSaved = useRef(false);

    useEffect(() => {
        let isActive = true;

        async function loadCategories(): Promise<void> {
            try {
                const categories =
                    await transactionService.getCategories();

                if (isActive) {
                    setCategoryState({
                        status: "ready",
                        categories,
                    });
                }
            } catch (error) {
                if (!isActive) {
                    return;
                }

                if (__DEV__) {
                    console.warn(
                        "[HomeFlow] Category load failed",
                        error,
                    );
                }

                setCategoryState({
                    status: "error",
                    message:
                        "Unable to load transaction categories.",
                });
            }
        }

        void loadCategories();

        return () => {
            isActive = false;
        };
    }, [transactionService, categoryRevision]);

    const retryCategories = useCallback(() => {
        setCategoryState({ status: "loading" });

        setCategoryRevision(
            (current) => current + 1,
        );
    }, []);

    const availableCategories =
        categoryState.status === "ready"
            ? getCategoriesForTransactionKind(
                categoryState.categories,
                values.kind,
            )
            : [];

    const validationErrors =
        validateTransactionForm(values);

    const hasValidCategory =
        availableCategories.some(
            (category) =>
                category.id === values.categoryId,
        );

    const hasChanges =
        hasTransactionFormChanges(
            values,
            initialValues,
        );

    const errors = hasAttemptedSubmit
        ? validationErrors
        : {};

    function setField(
        field: EditableField,
        value: string,
    ): void {
        if (
            submissionLock.current ||
            hasSaved.current
        ) {
            return;
        }

        setSaveError(null);

        setValues((current) => ({
            ...current,
            [field]: value,
        }));
    }

    function setKind(
        kind: TransactionKind,
    ): void {
        if (
            submissionLock.current ||
            hasSaved.current
        ) {
            return;
        }

        setSaveError(null);

        setValues((current) => {
            if (current.kind === kind) {
                return current;
            }

            return {
                ...current,
                kind,
                categoryId: "",
            };
        });
    }

    async function submit():
        Promise<Transaction | null> {
        if (
            submissionLock.current ||
            hasSaved.current
        ) {
            return null;
        }

        if (
            options.mode === "edit" &&
            !hasChanges
        ) {
            return null;
        }

        setHasAttemptedSubmit(true);
        setSaveError(null);

        if (
            Object.keys(validationErrors).length > 0
        ) {
            setSaveError(
                "Review the highlighted fields.",
            );

            return null;
        }

        if (!hasValidCategory) {
            setSaveError(
                "Select a category for this transaction type.",
            );

            return null;
        }

        if (
            options.mode === "edit" &&
            options.transaction.propertyId !==
                options.propertyId
        ) {
            setSaveError(
                "This transaction does not belong to your property.",
            );

            return null;
        }

        submissionLock.current = true;
        setIsSaving(true);

        try {
            const input =
                toCreateTransactionInput(values);

            const transaction =
                options.mode === "edit"
                    ? await transactionService.updateTransaction(
                        options.propertyId,
                        options.transaction.id,
                        input,
                    )
                    : await transactionService.createTransaction(
                        options.propertyId,
                        input,
                    );

            hasSaved.current = true;

            return transaction;
        } catch (error) {
            if (__DEV__) {
                console.warn(
                    `[HomeFlow] Transaction ${options.mode} failed`,
                    error,
                );
            }

            setSaveError(
                options.mode === "edit"
                    ? "Unable to update your transaction. Please try again."
                    : "Unable to save your transaction. Please try again.",
            );

            return null;
        } finally {
            submissionLock.current = false;
            setIsSaving(false);
        }
    }

    return {
        values,
        errors,
        categoryState,
        availableCategories,
        hasChanges,
        isSaving,
        saveError,
        setField,
        setKind,
        retryCategories,
        submit,
    };
}
