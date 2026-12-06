import type { IdGenerator } from "@/application/ports/runtime";
import * as Crypto from "expo-crypto";
export class ExpoIdGenerator implements IdGenerator {
  generate(): string {
    return Crypto.randomUUID();
  }
}
