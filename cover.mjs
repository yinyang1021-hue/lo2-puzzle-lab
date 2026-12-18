// Each board square is a required column. Each piece is optional but unique.
// Search a zero-cut placement, without rotating or reflecting the pieces.
export function cover({size, pieces}, limit = 100000) {
  const columns = Array.from({length: size ** 2}, () => []);
  for (const [piece, shape] of pieces.entries()) {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      if (shape.cells.some(([i,j]) => x+i >= size || y+j >= size)) continue;
      const cells = shape.cells.map(([i,j]) => (y+j)*size + x+i);
      const placement = {piece, x, y, cells};
      for (const c of cells) columns[c].push(placement);
    }
  }
  const filled = new Set(), used = new Set(), moves = [];
  let nodes = 0;
  function search() {
    if (++nodes > limit) throw Error('Search budget exceeded');
    if (filled.size === columns.length) return true;
    let choices;
    for (const [index, rows] of columns.entries()) {
      if (filled.has(index)) continue;
      const available = rows.filter(r => !used.has(r.piece) && !r.cells.some(c => filled.has(c)));
      if (!available.length) return false;
      if (!choices || available.length < choices.length) choices = available;
    }
    for (const row of choices) {
      used.add(row.piece);
      row.cells.forEach(c => filled.add(c));
      moves.push(row);
      if (search()) return true;
      moves.pop();
      row.cells.forEach(c => filled.delete(c));
      used.delete(row.piece);
    }
    return false;
  }
  const solved = search();
  return {solved, moves, nodes};
}
