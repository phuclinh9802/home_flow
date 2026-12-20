import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from "react";

import { I18nextProvider } from "react-i18next";

import {
    ActivityIndicator,
    Pressable,
    Text,
    View,
} from "react-native";

import { useAppServices } from "@/hooks/use-app-services";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { changeLanguagePreference } from "@/localization/change-language-preference";

import { getDeviceLanguageTags } from "@/localization/device-language";

import {
    initializeLocalization,
    type LocalizationSession,
} from "@/localization/initialize-localization";

import {
    LANGUAGE_LOCALES,
    type LanguagePreference,
} from "@/localization/types";

import { LocalizationContext } from "./localization-context";

type LocalizationProviderProps = {
    children: ReactNode;
    onInitialized?: () => void;
};

type LocalizationState =
    | { status: "loading" }
    | { status: "error" }
    | {
        status: "ready";
        session: LocalizationSession;
    };

export function LocalizationProvider({
    children,
    onInitialized,
}: LocalizationProviderProps) {
    const { languagePreferenceService } =
        useAppServices();

    const { colors } = useHomeFlowTheme();

    const [state, setState] =
        useState<LocalizationState>({
            status: "loading",
        });

    const [revision, setRevision] = useState(0);

    const [
        isChangingLanguage,
        setIsChangingLanguage,
    ] = useState(false);

    const operationInProgress = useRef(false);

    const sessionRef =
        useRef<LocalizationSession | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function initialize() {
            try {
                const session =
                    await initializeLocalization(
                        languagePreferenceService,
                        getDeviceLanguageTags(),
                    );

                if (cancelled) {
                    return;
                }

                sessionRef.current = session;

                setState({
                    status: "ready",
                    session,
                });
            } catch (error) {
                if (cancelled) {
                    return;
                }

                if (__DEV__) {
                    console.warn(
                        "[HomeFlow] Localization initialization failed",
                        error,
                    );
                }

                setState({ status: "error" });
            }
        }

        void initialize();

        return () => {
            cancelled = true;
        };
    }, [languagePreferenceService, revision]);

    useEffect(() => {
        if (state.status !== "loading") {
            onInitialized?.();
        }
    }, [state.status, onInitialized]);

    const setPreference = useCallback(
        async (
            preference: LanguagePreference,
        ): Promise<void> => {
            const current = sessionRef.current;

            if (current === null) {
                throw new Error(
                    "Localization is not ready.",
                );
            }

            if (operationInProgress.current) {
                throw new Error(
                    "A language change is already in progress.",
                );
            }

            if (current.preference === preference) {
                return;
            }

            operationInProgress.current = true;
            setIsChangingLanguage(true);

            try {
                const next =
                    await changeLanguagePreference(
                        languagePreferenceService,
                        current,
                        preference,
                        getDeviceLanguageTags(),
                    );

                sessionRef.current = next;

                setState({
                    status: "ready",
                    session: next,
                });
            } finally {
                operationInProgress.current = false;
                setIsChangingLanguage(false);
            }
        },
        [languagePreferenceService],
    );

    const retry = useCallback(() => {
        sessionRef.current = null;
        setState({ status: "loading" });
        setRevision((value) => value + 1);
    }, []);

    if (state.status !== "ready") {
        return (
            <View
                style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: colors.background,
                    padding: 24,
                    gap: 16,
                }}
            >
                {state.status === "loading" ? (
                    <ActivityIndicator
                        color={colors.accent}
                        accessibilityLabel="Loading language settings / Đang tải cài đặt ngôn ngữ"
                    />
                ) : (
                    <>
                        <Text
                            style={{
                                color: colors.text,
                                textAlign: "center",
                            }}
                        >
                            Unable to load language settings.
                            {"\n"}
                            Không thể tải cài đặt ngôn ngữ.
                        </Text>

                        <Pressable
                            accessibilityRole="button"
                            onPress={retry}
                            style={{
                                padding: 12,
                                minHeight: 44,
                            }}
                        >
                            <Text
                                style={{
                                    color: colors.text,
                                    fontWeight: "600",
                                }}
                            >
                                Try again / Thử lại
                            </Text>
                        </Pressable>
                    </>
                )}
            </View>
        );
    }

    const { session } = state;

    return (
        <I18nextProvider
            i18n={session.instance}
            defaultNS="translation"
        >
            <LocalizationContext.Provider
                value={{
                    preference: session.preference,
                    language: session.language,
                    locale: LANGUAGE_LOCALES[
                        session.language
                    ],
                    isChangingLanguage,
                    setPreference,
                }}
            >
                {children}
            </LocalizationContext.Provider>
        </I18nextProvider>
    );
}