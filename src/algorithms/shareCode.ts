export const SHARE_VERSION = 1

/** A 32-bit FNV-1a hash of a share code; used as a stable id for saving a shared puzzle. */
export function hashShareCode(code: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < code.length; i++) {
    hash ^= code.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}
export const MAX_SHARE_SIZE = 30
export const MAX_TITLE_LENGTH = 30

export interface SharedPuzzle {
  title: string
  /** `true` = filled, indexed `[row][column]`. */
  solution: boolean[][]
}

/**
 * Compact, URL-safe code for a puzzle: version, width, height, the cells packed as bits,
 * then the title as UTF-8, all in base64url. No server is needed to share it.
 */
export function encodeShareCode(puzzle: SharedPuzzle): string {
  const height = puzzle.solution.length
  const width = puzzle.solution[0]?.length ?? 0
  if (width < 1 || height < 1 || width > MAX_SHARE_SIZE || height > MAX_SHARE_SIZE) {
    throw new Error('puzzle size out of range')
  }
  const cellBytes = Math.ceil((width * height) / 8)
  const title = new TextEncoder().encode(truncateTitle(puzzle.title))
  const bytes = new Uint8Array(3 + cellBytes + title.length)
  bytes[0] = SHARE_VERSION
  bytes[1] = width
  bytes[2] = height
  puzzle.solution.forEach((row, r) =>
    row.forEach((filled, c) => {
      const bit = r * width + c
      if (filled) bytes[3 + (bit >> 3)]! |= 0x80 >> (bit & 7)
    }),
  )
  bytes.set(title, 3 + cellBytes)
  return toBase64Url(bytes)
}

/** The puzzle in a share code, or `null` if the code is damaged or unsupported. */
export function decodeShareCode(code: string): SharedPuzzle | null {
  const bytes = fromBase64Url(code)
  if (!bytes || bytes.length < 4 || bytes[0] !== SHARE_VERSION) return null
  const width = bytes[1]!
  const height = bytes[2]!
  if (width < 1 || height < 1 || width > MAX_SHARE_SIZE || height > MAX_SHARE_SIZE) return null
  const cellBytes = Math.ceil((width * height) / 8)
  if (bytes.length < 3 + cellBytes) return null

  const solution = Array.from({ length: height }, (_, r) =>
    Array.from({ length: width }, (_, c) => {
      const bit = r * width + c
      return (bytes[3 + (bit >> 3)]! & (0x80 >> (bit & 7))) !== 0
    }),
  )
  let title: string
  try {
    title = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(3 + cellBytes))
  } catch {
    return null
  }
  return { title: truncateTitle(title).trim() || '分享的題目', solution }
}

/** At most `MAX_TITLE_LENGTH` characters, never splitting an emoji or other surrogate pair. */
export function truncateTitle(title: string): string {
  return Array.from(title).slice(0, MAX_TITLE_LENGTH).join('')
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(code: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(code)) return null
  try {
    const binary = atob(code.replace(/-/g, '+').replace(/_/g, '/'))
    return Uint8Array.from(binary, (ch) => ch.charCodeAt(0))
  } catch {
    return null
  }
}
