import { useContext } from "react";

import { AppServicesContext } from "@/providers/app-services-context";

export function useAppServices() {
  const services = useContext(AppServicesContext);

  if (services === null) {
    throw new Error(
      "useAppServices must be used within AppServicesProvider.",
    );
  }

  return services;
}
