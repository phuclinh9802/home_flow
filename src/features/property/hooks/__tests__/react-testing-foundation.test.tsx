import {
    describe,
    expect,
    it,
} from "@jest/globals";
import {
    act,
    fireEvent,
    render,
    renderHook,
    screen,
} from "@testing-library/react-native";
import { useState } from "react";
import {
    Pressable,
    Text,
    View,
} from "react-native";

function Counter() {
    const [count, setCount] = useState(0);

    return (
        <View>
            <Text>Count: {count}</Text>

            <Pressable
                accessibilityRole="button"
                onPress={() => {
                    setCount((previous) => previous + 1);
                }}
            >
                <Text>Increment</Text>
            </Pressable>
        </View>
    );
}

describe("React testing foundation", () => {
    it("renders a mounted React Native component", async () => {
        await render(<Counter />);

        expect(
            screen.getByText("Count: 0"),
        ).toBeTruthy();
    });

    it("updates the component after user interaction", async () => {
        await render(<Counter />);

        await fireEvent.press(
            screen.getByRole("button", {
                name: "Increment",
            }),
        );

        expect(
            screen.getByText("Count: 1"),
        ).toBeTruthy();
    });

    it("supports mounted React hooks", async () => {
        const { result } = await renderHook(
            () => useState(0),
        );

        expect(result.current[0]).toBe(0);

        await act(async () => {
            result.current[1](5);
        });

        expect(result.current[0]).toBe(5);
    });
});