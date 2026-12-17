import { randomUUID } from 'expo-crypto';

/** Client generated UUID, used as the idempotency key for hand-ins. */
export function newId(): string {
  return randomUUID();
}
