import type { Clock } from "@/application/ports/runtime";

export class SystemClock implements Clock {
  now(): string {
    return new Date().toISOString();
  }
}
