
import { useState } from "react";
import { Keyboard } from "react-native";

import { useProperty } from "@/hooks/use-property";

import { PropertyFormLayout } from "./property-form-layout";

export function PropertySetupForm() {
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
    <PropertyFormLayout
      mode="create"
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
      onSubmit={handleSubmit}
    />
  );
}
