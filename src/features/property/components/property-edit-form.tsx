
import { useState } from "react";
import { Alert, Keyboard } from "react-native";

import type { Property } from "@/domain/models/property";
import { toCents } from "@/domain/value-objects/money";
import { useProperty } from "@/hooks/use-property";
import { useToast } from "@/hooks/use-toast";

import { PropertyFormLayout } from "./property-form-layout";

type PropertyEditFormProps = {
  property: Property;
  onClose: () => void;
};

export function PropertyEditForm({
  property,
  onClose,
}: PropertyEditFormProps) {
  const {
    updateProperty,
    isSaving,
    saveError,
    clearSaveError,
  } = useProperty();

  const { showToast } = useToast();

  const initialPrice =
    property.purchasePrice === null
      ? ""
      : (
        toCents(property.purchasePrice) / 100
      ).toFixed(2);

  const initialDate = property.purchaseDate ?? "";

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

      showToast({
        title: "Property updated",
        tone: "success",
        duration: 2500,
      });
    }
  }


  function handleCancel(): void {
    if (isSaving) {
      return;
    }

    Keyboard.dismiss();

    function discardChanges(): void {
      clearSaveError();
      onClose();
    }

    if (!hasChanges) {
      discardChanges();
      return;
    }

    Alert.alert(
      "Discard changes?",
      "Your unsaved property changes will be lost.",
      [
        {
          text: "Keep editing",
          style: "cancel",
        },
        {
          text: "Discard changes",
          style: "destructive",
          onPress: discardChanges,
        },
      ],
    );
  }


  return (
    <PropertyFormLayout
      mode="edit"
      name={name}
      address={address}
      purchasePrice={purchasePrice}
      purchaseDate={purchaseDate}
      onNameChange={setName}
      onAddressChange={setAddress}
      onPurchasePriceChange={setPurchasePrice}
      onPurchaseDateChange={setPurchaseDate}
      canSubmit={canSubmit}
      isSaving={isSaving}
      saveError={saveError}
      onSubmit={() => {
        void handleSubmit();
      }}
      onCancel={handleCancel}
      hasChanges={hasChanges}
    />
  );
}
