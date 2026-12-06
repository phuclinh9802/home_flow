import { useSQLiteContext } from "expo-sqlite";
import { useMemo, type ReactNode } from "react";

import { createServices } from "@/infrastructure/composition/create-services";

import { AppServicesContext } from "./app-services-context";

type AppServicesProviderProps = {
  children: ReactNode;
};

export function AppServicesProvider({
  children,
}: AppServicesProviderProps) {
  const db = useSQLiteContext();

  const services = useMemo(
    () => createServices(db),
    [db],
  );

  return (
    <AppServicesContext.Provider value={services}>
      {children}
    </AppServicesContext.Provider>
  );
}
