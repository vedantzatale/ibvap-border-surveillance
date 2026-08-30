/**
 * Real SHA-256 hashing via the browser's WebCrypto API. Used to build the
 * simulated evidence ledger's hash chain — the hashes and integrity checks
 * are genuinely computed, only the distributed-consensus network is mocked.
 */
export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function truncateHash(hash: string, head = 6, tail = 5): string {
  if (hash.length <= head + tail) return hash
  return `${hash.slice(0, head)}...${hash.slice(-tail)}`
}
