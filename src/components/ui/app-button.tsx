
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
    variant?: "primary" | "secondary";
    disabled?: boolean;
    loading?: boolean;
    loadingLabel?: string;
    style?: StyleProp<ViewStyle>;
};

export function AppButton({
    label,
    onPress,
    variant = "primary",
    disabled = false,
    loading = false,
    loadingLabel,
    style,
}: AppButtonProps) {
    const { colors, spacing, radius } =
        useHomeFlowTheme();

    const isDisabled = disabled || loading;
    const isPrimary = variant === "primary";

    const scale = useSharedValue<number>(
        HomeFlowMotion.scale.normal,
    );

    const foregroundColor = isPrimary
        ? colors.onPrimary
        : colors.text;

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
                    minHeight: 52,
                    justifyContent: "center",
                    alignItems: "center",
                    paddingHorizontal: spacing.xl,
                    paddingVertical: spacing.md,
                    borderRadius: radius.lg,
                    borderWidth: 1,
                    borderColor: isPrimary
                        ? colors.primary
                        : colors.border,
                    backgroundColor: isPrimary
                        ? colors.primary
                        : colors.surface,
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
                        color={foregroundColor}
                    />
                ) : null}

                <AppText
                    variant="label"
                    tone={isPrimary ? "onPrimary" : "text"}
                    style={{ textAlign: "center" }}
                >
                    {loading ? loadingLabel ?? label : label}
                </AppText>
            </View>
        </AnimatedPressable>
    );
}
