
import { createContext } from "react";

export type StartupContextValue = {
  isRevealed: boolean;
};

export const StartupContext =
  createContext<StartupContextValue>({
    isRevealed: true,
  });
