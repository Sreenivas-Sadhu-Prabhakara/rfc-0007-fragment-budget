export const PAYLOAD_LIMIT = 1006;
export const HEADER_BYTES = 4;
export const BUFFER_BYTES = 1024;
export const MAX_BYTES = 1006000;

export function splitBudget(bytes) {
  if (!Number.isSafeInteger(bytes) || bytes < 0 || bytes > MAX_BYTES) {
    throw new RangeError(`Enter a whole byte count from 0 to ${MAX_BYTES.toLocaleString('en-US')}.`);
  }
  const fragments = [];
  for (let start = 0; start < bytes; start += PAYLOAD_LIMIT) {
    const payload = Math.min(PAYLOAD_LIMIT, bytes - start);
    fragments.push({number: fragments.length + 1, start, end: start + payload - 1,
      payload, messageBytes: payload + HEADER_BYTES, unused: BUFFER_BYTES - payload - HEADER_BYTES});
  }
  const count = fragments.length;
  return {bytes, count, fragments, overhead: count * HEADER_BYTES,
    messageBytes: bytes + count * HEADER_BYTES, allocated: count * BUFFER_BYTES,
    unused: count * BUFFER_BYTES - bytes - count * HEADER_BYTES,
    efficiency: bytes === 0 ? 0 : bytes / (bytes + count * HEADER_BYTES)};
}

export function utf8Budget(text) {
  if (typeof text !== 'string') throw new TypeError('Enter a text sample.');
  return splitBudget(new TextEncoder().encode(text).length);
}
