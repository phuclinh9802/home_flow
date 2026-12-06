
import { useContext } from "react";

import { StartupContext } from "@/providers/startup-context";

export function useStartup() {
  return useContext(StartupContext);
}
