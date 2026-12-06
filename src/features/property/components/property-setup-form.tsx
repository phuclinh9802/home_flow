import { useState } from "react";
import {
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    View,
} from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppInput } from "@/components/ui/app-input";
import { AppText } from "@/components/ui/app-text";
import { Card } from "@/components/ui/card";
import { FormError } from "@/components/ui/form-error";
import { Screen } from "@/components/ui/screen";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";

export function PropertySetupForm() {
  const { spacing } = useHomeFlowTheme();

  const {
    createProperty,
    isSaving,
    saveError,
  } = useProperty();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [purchasePrice, setPurchasePrice] =
    useState("");
  const [purchaseDate, setPurchaseDate] =
    useState("");

  const canSubmit =
    name.trim().length > 0 &&
    address.trim().length > 0 &&
    !isSaving;

  function handleSubmit(): void {
    if (!canSubmit) {
      return;
    }

    Keyboard.dismiss();

    void createProperty({
      name,
      address,
      purchasePrice,
      purchaseDate,
    });
  }

  return (
    <KeyboardAvoidingView
      behavior={
        Platform.OS === "ios" ? "padding" : undefined
      }
      style={{ flex: 1 }}
    >
      <Screen>
        <View style={{ gap: spacing.xl }}>
          {/* Introduction */}
          <View style={{ gap: spacing.sm }}>
            <AppText
              variant="label"
              tone="textSecondary"
            >
              HOMEFLOW · GET STARTED
            </AppText>

            <AppText variant="h1">
              A place to call home.
            </AppText>

            <AppText
              variant="body"
              tone="textSecondary"
            >
              Set up your property and start
              understanding the true cost of your home.
            </AppText>
          </View>

          {/* Property information */}
          <Card style={{ gap: spacing.lg }}>
            <AppText variant="h3">
              Property details
            </AppText>

            <AppInput
              label="Property name"
              required
              value={name}
              onChangeText={setName}
              placeholder="My Home"
              autoCapitalize="words"
              maxLength={100}
              editable={!isSaving}
              returnKeyType="done"
            />

            <AppInput
              label="Property address"
              required
              value={address}
              onChangeText={setAddress}
              placeholder="Enter your address"
              autoCapitalize="words"
              maxLength={500}
              editable={!isSaving}
              multiline
              style={{
                minHeight: 76,
                textAlignVertical: "top",
              }}
            />

            <AppInput
              label="Purchase price"
              prefix="$"
              value={purchasePrice}
              onChangeText={setPurchasePrice}
              placeholder="340000.00"
              keyboardType="decimal-pad"
              editable={!isSaving}
              helperText="Optional. Enter the original purchase price."
            />

            <AppInput
              label="Purchase date"
              value={purchaseDate}
              onChangeText={setPurchaseDate}
              placeholder="YYYY-MM-DD"
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={10}
              editable={!isSaving}
              helperText="Optional. Example: 2025-12-22."
            />
          </Card>

          <FormError message={saveError} />

          {/* Submission */}
          <View style={{ gap: spacing.md }}>
            <AppButton
              label="Create my property"
              loadingLabel="Saving property..."
              onPress={handleSubmit}
              disabled={!canSubmit}
              loading={isSaving}
            />

            <AppText
              variant="caption"
              tone="textSecondary"
              style={{ textAlign: "center" }}
            >
              Your property information is stored
              locally on your device.
            </AppText>
          </View>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
