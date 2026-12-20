import * as SplashScreen from "expo-splash-screen";
import { SymbolView } from "expo-symbols";
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";
import { StyleSheet, Text, View } from "react-native";

import Animated, {
    Easing,
    Extrapolation,
    interpolate,
    ReduceMotion,
    useAnimatedReaction,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";

import { scheduleOnRN } from "react-native-worklets";

const BRAND = {
    background: "#141C19",
    surface: "#29483D",
    border: "#416B5B",
    gold: "#D2B77E",
    text: "#F1EEE5",
    muted: "#ABB8AE",
} as const;

const SPLASH_DURATION = 1800;
const REVEAL_THRESHOLD = 0.82;

type HomeFlowSplashProps = {
    onReveal: () => void;
    isReady: boolean;
};

export function HomeFlowSplash({
    onReveal,
    isReady,
}: HomeFlowSplashProps) {
    const [visible, setVisible] = useState(true);
    const [hasLayout, setHasLayout] = useState(false);
    const started = useRef(false);

    const reducedMotion = useReducedMotion();

    const progress = useSharedValue<number>(0);

    useAnimatedReaction(
        () => progress.value >= REVEAL_THRESHOLD,
        (shouldReveal, previouslyRevealed) => {
            if (shouldReveal && !previouslyRevealed) {
                scheduleOnRN(onReveal);
            }
        },
    );

    const overlayStyle = useAnimatedStyle(() => ({
        opacity: interpolate(
            progress.value,
            [0, 0.82, 1],
            [1, 1, 0],
            Extrapolation.CLAMP,
        ),
    }));

    const logoStyle = useAnimatedStyle(() => ({
        transform: [
            {
                scale: interpolate(
                    progress.value,
                    [0, 0.25, 1],
                    [0.82, 1, 1],
                    Extrapolation.CLAMP,
                ),
            },
        ],
    }));

    const ringStyle = useAnimatedStyle(() => ({
        opacity: interpolate(
            progress.value,
            [0, 0.1, 0.45, 1],
            [0, 0.5, 0, 0],
            Extrapolation.CLAMP,
        ),
        transform: [
            {
                scale: interpolate(
                    progress.value,
                    [0, 0.45, 1],
                    [0.85, 1.6, 1.6],
                    Extrapolation.CLAMP,
                ),
            },
        ],
    }));

    const wordmarkStyle = useAnimatedStyle(() => ({
        opacity: interpolate(
            progress.value,
            [0.1, 0.35],
            [0, 1],
            Extrapolation.CLAMP,
        ),
        transform: [
            {
                translateY: interpolate(
                    progress.value,
                    [0.1, 0.35],
                    [12, 0],
                    Extrapolation.CLAMP,
                ),
            },
        ],
    }));

    const taglineStyle = useAnimatedStyle(() => ({
        opacity: interpolate(
            progress.value,
            [0.2, 0.45],
            [0, 1],
            Extrapolation.CLAMP,
        ),
        transform: [
            {
                translateY: interpolate(
                    progress.value,
                    [0.2, 0.45],
                    [8, 0],
                    Extrapolation.CLAMP,
                ),
            },
        ],
    }));

    const reveal = useCallback(async (): Promise<void> => {
        if (started.current) {
            return;
        }

        started.current = true;

        try {
            await SplashScreen.hideAsync();
        } catch (error) {
            console.warn(
                "[HomeFlow] Native splash hide failed:",
                error,
            );

            onReveal();
            setVisible(false);
            return;
        }

        if (reducedMotion) {
            onReveal();
            setVisible(false);
            return;
        }

        progress.set(
            withTiming(
                1,
                {
                    duration: SPLASH_DURATION,
                    easing: Easing.linear,
                    reduceMotion: ReduceMotion.System,
                },
                (finished) => {
                    "worklet";

                    if (finished) {
                        scheduleOnRN(onReveal);
                        scheduleOnRN(setVisible, false);
                    }
                },
            ),
        );
    }, [onReveal, progress, reducedMotion]);

    useEffect(() => {
        if (!hasLayout || !isReady) {
            return;
        }

        const frameId = requestAnimationFrame(() => {
            void reveal();
        });

        return () => {
            cancelAnimationFrame(frameId);
        };
    }, [hasLayout, isReady, reveal]);

    if (!visible) {
        return null;
    }

    return (
        <Animated.View
            onLayout={() => {
                setHasLayout(true);
            }}
            style={[styles.overlay, overlayStyle]}
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
        >
            <View style={styles.brandContainer}>
                <View style={styles.logoContainer}>
                    <Animated.View
                        style={[styles.ring, ringStyle]}
                    />

                    <Animated.View
                        style={[styles.logoTile, logoStyle]}
                    >
                        <SymbolView
                            name="house"
                            size={60}
                            tintColor={BRAND.gold}
                            weight="light"
                            fallback={
                                <Text style={styles.fallbackIcon}>
                                    ⌂
                                </Text>
                            }
                        />
                    </Animated.View>
                </View>

                <Animated.View style={wordmarkStyle}>
                    <Text style={styles.wordmark}>
                        Home
                        <Text style={styles.wordmarkAccent}>
                            Flow
                        </Text>
                    </Text>
                </Animated.View>

                <Animated.View style={taglineStyle}>
                    <Text style={styles.tagline}>
                        Your home. Your finances.
                    </Text>
                </Animated.View>
            </View>

            <Animated.View
                style={[styles.footer, taglineStyle]}
            >
                <Text style={styles.footerText}>
                    MODERN ESTATE
                </Text>
            </Animated.View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFill,
        backgroundColor: BRAND.background,
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        elevation: 1000,
    },

    brandContainer: {
        alignItems: "center",
    },

    logoContainer: {
        width: 150,
        height: 150,
        alignItems: "center",
        justifyContent: "center",
    },

    ring: {
        position: "absolute",
        width: 112,
        height: 112,
        borderRadius: 56,
        borderWidth: 1,
        borderColor: BRAND.gold,
    },

    logoTile: {
        width: 112,
        height: 112,
        borderRadius: 30,
        backgroundColor: BRAND.surface,
        borderWidth: 1,
        borderColor: BRAND.border,
        alignItems: "center",
        justifyContent: "center",
    },

    fallbackIcon: {
        color: BRAND.gold,
        fontSize: 60,
    },

    wordmark: {
        color: BRAND.text,
        fontSize: 42,
        fontWeight: "700",
        letterSpacing: -1.8,
        marginTop: 12,
    },

    wordmarkAccent: {
        color: BRAND.gold,
    },

    tagline: {
        color: BRAND.muted,
        fontSize: 13,
        fontWeight: "400",
        letterSpacing: 0.8,
        marginTop: 12,
    },

    footer: {
        position: "absolute",
        bottom: 64,
    },

    footerText: {
        color: BRAND.muted,
        fontSize: 10,
        fontWeight: "500",
        letterSpacing: 3,
    },
});
