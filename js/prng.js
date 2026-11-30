// The Bolt House - Deterministic PRNG and Path Hashing

// 32-bit string hash (Murmur/FNV style)
export function hashString(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

// Extract safe path and hash from URL or path string
export function getPathMetadata(rawPath = '/') {
  let cleanPath = '/';
  try {
    cleanPath = decodeURIComponent(rawPath);
  } catch {
    cleanPath = rawPath;
  }

  // Strip trailing slashes, cap at 60 characters
  cleanPath = cleanPath.trim().replace(/\/+$/, '') || '/';
  if (cleanPath.length > 60) {
    cleanPath = cleanPath.slice(0, 60);
  }

  // Calculate path depth (number of slashes)
  const segments = cleanPath.split('/').filter(Boolean);
  const depth = segments.length;

  const seed = hashString(cleanPath);
  const machineName = `UNIT ${cleanPath.toUpperCase()}`;

  // Deterministic year between 1961 and 1999
  const prng = createMulberry32(seed);
  const lastSeenYear = 1961 + Math.floor(prng() * 39);

  return {
    cleanPath,
    depth,
    seed,
    machineName,
    lastSeenYear
  };
}

// Mulberry32 generator
export function createMulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
