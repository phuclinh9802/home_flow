import { createContext } from "react";

import type { AppServices } from "@/infrastructure/composition/create-services";

export const AppServicesContext =
  createContext<AppServices | null>(null);
