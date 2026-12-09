
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";

import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppToast } from "@/components/ui/app-toast";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import {
    ToastContext,
    type ToastInput,
} from "./toast-context";

type ActiveToast = ToastInput & {
  id: number;
};

export function ToastProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { spacing } = useHomeFlowTheme();
  const insets = useSafeAreaInsets();

  const [toast, setToast] =
    useState<ActiveToast | null>(null);

  const nextId = useRef(0);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const showToast = useCallback(
    (input: ToastInput) => {
      nextId.current += 1;

      setToast({
        ...input,
        id: nextId.current,
      });
    },
    [],
  );

  useEffect(() => {
    if (toast === null) {
      return;
    }

    const timeout = setTimeout(
      dismissToast,
      toast.duration ?? 3500,
    );

    return () => {
      clearTimeout(timeout);
    };
  }, [toast, dismissToast]);

  const contextValue = useMemo(
    () => ({
      showToast,
      dismissToast,
    }),
    [showToast, dismissToast],
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}

      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          top: insets.top + spacing.sm,
          left: spacing.screen,
          right: spacing.screen,
          zIndex: 1000,
        }}
      >
        {toast ? (
          <AppToast
            key={toast.id}
            {...toast}
            onDismiss={dismissToast}
          />
        ) : null}
      </View>
    </ToastContext.Provider>
  );
}
