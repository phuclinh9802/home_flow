import type { TranslationDictionary } from "./resources";

type LeafKeys<T> = {
  [K in keyof T & string]:
    T[K] extends string
      ? K
      : T[K] extends object
        ? `${K}.${LeafKeys<T[K]>}`
        : never;
}[keyof T & string];

export type TranslationKey =
  LeafKeys<TranslationDictionary>;