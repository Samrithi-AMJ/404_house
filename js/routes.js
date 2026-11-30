// The Bolt House - Route Directory and Fuzzy Matching
export const KNOWN_ROUTES = [
  { path: '/', label: 'Workshop Office', description: 'Main operational floor and diagnostic map' },
  { path: '/about/', label: 'About & Archives', description: 'Mechanical archive and system documentation' }
];

// Levenshtein distance calculation for string similarity
export function levenshteinDistance(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,       // deletion
        dp[i][j - 1] + 1,       // insertion
        dp[i - 1][j - 1] + cost // substitution
      );
    }
  }

  return dp[m][n];
}

// Find closest matching route or suggest homepage
export function suggestRoute(rawPath) {
  if (!rawPath || rawPath === '/' || rawPath === '/404.html') {
    return null;
  }

  const clean = rawPath.toLowerCase().replace(/\/+$/, '') || '/';

  // Check direct prefix matches or close Levenshtein distances
  let bestMatch = null;
  let minScore = Infinity;

  for (const route of KNOWN_ROUTES) {
    const routeClean = route.path.toLowerCase().replace(/\/+$/, '') || '/';
    if (routeClean === '/') continue; // Don't fuzzy-match to root

    // Prefix match check
    if (clean.startsWith(routeClean) || routeClean.startsWith(clean)) {
      return route;
    }

    const dist = levenshteinDistance(clean, routeClean);
    // Allow similarity threshold based on string length
    if (dist <= 3 && dist < minScore) {
      minScore = dist;
      bestMatch = route;
    }
  }

  return bestMatch;
}
