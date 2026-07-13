export function availableStock(onHand: number, reserved: number) {
  return Math.max(0, onHand - reserved);
}

export function assertCanReserve(onHand: number, reserved: number, requested: number) {
  if (!Number.isInteger(requested) || requested < 1) throw new Error("INVALID_QUANTITY");
  if (availableStock(onHand, reserved) < requested) throw new Error("INSUFFICIENT_STOCK");
}
