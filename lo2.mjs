// Canonical ASCII profile. The checksum detects copying mistakes.
export function wrap(payload) {
  const body = 'LO2:' + btoa(payload).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  let hash = 0x811c9dc5;
  for (const char of body) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
  return body + ':' + (hash >>> 0).toString(16).padStart(8, '0');
}

export function decode(input) {
  const code = input.trim();
  if (code.length > 600 || !/^LO2:[\w-]+:[\da-fA-F]{8}$/.test(code)) throw Error('Invalid envelope');
  const [, data, check] = code.split(':');
  const raw = atob(data.replaceAll('-', '+').replaceAll('_', '/'));
  if (wrap(raw) !== 'LO2:' + data + ':' + check.toLowerCase()) throw Error('Checksum or encoding');
  if (!/^[4-7]\|[012]\|[01]\|\d\.(?:[0-4]{2}){1,10}(?:,\d\.(?:[0-4]{2}){1,10}){1,11}$/.test(raw))
    throw Error('Invalid LO2 fields');

  const [width, budget, multi, rack] = raw.split('|');
  const pieces = rack.split(',').map(token => {
    const points = token.slice(2).match(/../g).map(pair => Array.from(pair, Number));
    const left = Math.min(...points.map(p => p[0]));
    const top = Math.min(...points.map(p => p[1]));
    const cells = points.map(([x,y]) => [x-left, y-top]).sort(([x,y],[a,b]) => y-b || x-a);
    const seen = new Set([String(cells[0])]);
    for (const key of seen) {
      const [a,b] = key.split(',').map(Number);
      for (const [x,y] of cells)
        if (Math.abs(x-a)+Math.abs(y-b) === 1) seen.add(String([x,y]));
    }
    if (seen.size !== cells.length) throw Error('Repeated or disconnected cells');
    return {color: Number(token[0]), cells};
  });
  if (pieces.reduce((sum,p) => sum + p.cells.length, 0) <= Number(width)**2)
    throw Error('No surplus area');
  return {size: Number(width), cuts: Number(budget), multi: multi === '1', pieces};
}
