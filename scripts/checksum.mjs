import { createHash } from 'node:crypto';

export function checksum(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}
