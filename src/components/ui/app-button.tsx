
import { useEffect } from "react";
import {
    ActivityIndicator,
    Pressable,
    View,
    type StyleProp,
    type ViewStyle,
} from "react-native";

import Animated, {
    Easing,
    ReduceMotion,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from "react-native-reanimated";

import { HomeFlowMotion } from "@/constants/homeflow-motion";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { AppText } from "./app-text";

const AnimatedPressable =
    Animated.createAnimatedComponent(Pressable);

type AppButtonProps = {
    label: string;
    onPress: () => void;
    variant?:
    | "primary"
    | "secondary"
    | "ghost"
    | "destructive";
    size?: "small" | "medium" | "large";
    shape?: "rounded" | "pill";
    disabled?: boolean;
    loading?: boolean;
    loadingLabel?: string;
    style?: StyleProp<ViewStyle>;
};

export function AppButton({
    label,
    onPress,
    variant = "primary",
    size = "large",
    shape = "rounded",
    disabled = false,
    loading = false,
    loadingLabel,
    style,
}: AppButtonProps) {
    const { colors, spacing, radius } =
        useHomeFlowTheme();

    const isDisabled = disabled || loading;
    const appearance = {
        primary: {
            backgroundColor: colors.primary,
            borderColor: colors.primary,
            foregroundColor: colors.onPrimary,
            tone: "onPrimary",
        },
        secondary: {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            foregroundColor: colors.text,
            tone: "text",
        },
        ghost: {
            backgroundColor: "transparent",
            borderColor: "transparent",
            foregroundColor: colors.success,
            tone: "success",
        },
        destructive: {
            backgroundColor: colors.errorSoft,
            borderColor: "transparent",
            foregroundColor: colors.error,
            tone: "error",
        },
    } as const;

    const dimensions = {
        small: {
            minHeight: 44,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
        },
        medium: {
            minHeight: 48,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.sm,
        },
        large: {
            minHeight: 52,
            paddingHorizontal: spacing.xl,
            paddingVertical: spacing.md,
        },
    } as const;

    const currentAppearance = appearance[variant];
    const currentDimensions = dimensions[size];

    const scale = useSharedValue<number>(
        HomeFlowMotion.scale.normal,
    );

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    useEffect(() => {
        if (isDisabled) {
            scale.set(
                withTiming(HomeFlowMotion.scale.normal, {
                    duration: HomeFlowMotion.duration.fast,
                    reduceMotion: ReduceMotion.System,
                }),
            );
        }
    }, [isDisabled, scale]);

    function handlePressIn(): void {
        if (isDisabled) {
            return;
        }

        scale.set(
            withTiming(HomeFlowMotion.scale.pressed, {
                duration: HomeFlowMotion.duration.fast,
                easing: Easing.out(Easing.cubic),
                reduceMotion: ReduceMotion.System,
            }),
        );
    }

    function handlePressOut(): void {
        scale.set(
            withSpring(HomeFlowMotion.scale.normal, {
                ...HomeFlowMotion.spring.responsive,
                reduceMotion: ReduceMotion.System,
            }),
        );
    }

    return (
        <AnimatedPressable
            accessibilityRole="button"
            accessibilityLabel={
                loading ? loadingLabel ?? label : label
            }
            accessibilityState={{
                disabled: isDisabled,
                busy: loading,
            }}
            disabled={isDisabled}
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={[
                {
                    ...currentDimensions,
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius:
                        shape === "pill"
                            ? radius.full
                            : radius.lg,
                    borderWidth: 1,
                    borderColor: currentAppearance.borderColor,
                    backgroundColor:
                        currentAppearance.backgroundColor,
                    opacity: isDisabled ? 0.6 : 1,
                },
                style,
                animatedStyle,
            ]}
        >
            <View
                style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: spacing.sm,
                }}
            >
                {loading ? (
                    <ActivityIndicator
                        size="small"
                        color={currentAppearance.foregroundColor}
                    />
                ) : null}

                <AppText
                    variant="label"
                    tone={currentAppearance.tone}
                    style={{ textAlign: "center" }}
                >
                    {loading ? loadingLabel ?? label : label}
                </AppText>
            </View>
        </AnimatedPressable>
    );
}
