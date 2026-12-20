import { useRef, useState } from "react";

import { useAppServices } from "@/hooks/use-app-services";

import type { TransactionDeleteErrorKey } from "../utils/transaction-delete-error";

export function useDeleteTransaction(
  propertyId: string | null,
  transactionId: string | null,
) {
  const { transactionService } = useAppServices();

  const [isDeleting, setIsDeleting] = useState(false);

  const [deleteError, setDeleteError] =
    useState<TransactionDeleteErrorKey | null>(null);

  const deletionLock = useRef(false);
  const hasDeleted = useRef(false);

  function clearDeleteError(): void {
    if (deletionLock.current) {
      return;
    }

    setDeleteError(null);
  }

  async function deleteTransaction(): Promise<boolean> {
    if (deletionLock.current || hasDeleted.current) {
      return false;
    }

    if (!propertyId || !transactionId) {
      setDeleteError("transactionDelete.unavailable");

      return false;
    }

    deletionLock.current = true;

    setIsDeleting(true);
    setDeleteError(null);

    try {
      await transactionService.deleteTransaction(propertyId, transactionId);

      hasDeleted.current = true;

      return true;
    } catch (error) {
      if (__DEV__) {
        console.warn("[HomeFlow] Transaction deletion failed", error);
      }

      setDeleteError("transactionDelete.failed");

      return false;
    } finally {
      deletionLock.current = false;
      setIsDeleting(false);
    }
  }

  return {
    isDeleting,
    deleteError,
    clearDeleteError,
    deleteTransaction,
  };
}
