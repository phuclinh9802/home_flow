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
import type { Property } from "@/domain/models/property";
import { toCents } from "@/domain/value-objects/money";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";

type PropertyEditFormProps = {
  property: Property;
  onClose: () => void;
};

export function PropertyEditForm({
  property,
  onClose,
}: PropertyEditFormProps) {
  const { spacing } = useHomeFlowTheme();

  const {
    updateProperty,
    isSaving,
    saveError,
    clearSaveError,
  } = useProperty();

  const initialPrice =
    property.purchasePrice === null
      ? ""
      : (
          toCents(property.purchasePrice) / 100
        ).toFixed(2);

  const initialDate =
    property.purchaseDate ?? "";

  const [name, setName] = useState(property.name);
  const [address, setAddress] = useState(
    property.address,
  );
  const [purchasePrice, setPurchasePrice] =
    useState(initialPrice);
  const [purchaseDate, setPurchaseDate] =
    useState(initialDate);

  const hasChanges =
    name.trim() !== property.name ||
    address.trim() !== property.address ||
    purchasePrice.trim() !== initialPrice ||
    purchaseDate.trim() !== initialDate;

  const canSubmit =
    hasChanges &&
    name.trim().length > 0 &&
    address.trim().length > 0 &&
    !isSaving;

  async function handleSubmit(): Promise<void> {
    if (!canSubmit) {
      return;
    }

    Keyboard.dismiss();

    const success = await updateProperty({
      name,
      address,
      purchasePrice,
      purchaseDate,
    });

    if (success) {
      onClose();
    }
  }

  function handleCancel(): void {
    if (isSaving) {
      return;
    }

    Keyboard.dismiss();
    clearSaveError();
    onClose();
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
          <View style={{ gap: spacing.sm }}>
            <AppText
              variant="label"
              tone="textSecondary"
            >
              HOMEFLOW · PROPERTY
            </AppText>

            <AppText variant="h1">
              Edit property
            </AppText>

            <AppText
              variant="body"
              tone="textSecondary"
            >
              Keep your home information up to date.
            </AppText>
          </View>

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
              helperText="Optional. Original purchase price."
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
              helperText="Optional. Use YYYY-MM-DD."
            />
          </Card>

          <FormError message={saveError} />

          <View style={{ gap: spacing.md }}>
            <AppButton
              label="Save changes"
              loadingLabel="Saving changes..."
              disabled={!canSubmit}
              loading={isSaving}
              onPress={() => {
                void handleSubmit();
              }}
            />

            <AppButton
              label="Cancel"
              variant="secondary"
              disabled={isSaving}
              onPress={handleCancel}
            />

            <AppText
              variant="caption"
              tone="textSecondary"
              style={{ textAlign: "center" }}
            >
              Updating your property will not remove
              its associated financial records.
            </AppText>
          </View>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
