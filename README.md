# LO2 Puzzle Lab

Explore exact cover on a board you can turn and step through. The lab pairs a small Three.js visualizer with a [share-code specification](FORMAT.md) and a reproducible benchmark of 150 synthetic polyomino puzzles.

[Play The Little Offcuts](https://3dblockpuzzle.com/) · [Read the exact-cover walkthrough](https://3dblockpuzzle.com/exact-cover-solver-explained) · [Try the puzzle editor](https://3dblockpuzzle.com/editor)

![Board 4 with 40 of 49 cells filled. The dark squares form the final gap.](preview.png)

## Try it

Use Node.js 22 or later. Tests and the benchmark run with Node alone.

```sh
npm test
npm run bench
```

For the viewer, install the pinned Three.js dependency and serve this directory over HTTP. With Python 3 available, run

```sh
npm ci --ignore-scripts
python -m http.server 8080 --bind 127.0.0.1
```

Open [localhost:8080](http://127.0.0.1:8080) in a WebGL 2 browser. On board 4, nine empty cells remain. Press **Next** to place the last piece. One spare stays on the rack. Drag horizontally to orbit, or move the slider to inspect earlier steps. Try board 5 for a counterexample.

[viewer.mjs](viewer.mjs) draws up to 49 cells in one instanced mesh. Each change updates per-instance transforms and colors, then renders once. The camera uses orthographic projection so square sizes stay consistent as you orbit.

## What the benchmark measures

For each board, determine whether a subset of whole pieces covers every cell exactly once. A placement can translate a piece. Its orientation stays fixed. The benchmark gives every case a zero-cut budget.

| Cases | Boards | Expected result | Reason |
| ---: | --- | --- | --- |
| 120 | 4×4 to 7×7 | Solvable | Merge neighboring cells of a complete grid, then add a spare piece. |
| 30 | 5×5 | Impossible | Every piece has even area. The board has 25 cells. |

[cover.mjs](cover.mjs) uses a simple generalized Algorithm X search. Board cells are primary columns and piece identities are secondary columns. At each node it branches on an uncovered square with the fewest legal placements. A search limit raises an error, so an interrupted run cannot pass as a proof of impossibility.

- [cases.json](cases.json) contains a numeric ID, the expected Boolean result and one LO2 string per case. IDs belong to this corpus only.
- `npm run generate` regenerates all cases from seed `20261218`. With the supplied order, the reference run visits 111,413 nodes, including roots and terminal nodes.
- [test.mjs](test.mjs) replays placements from their coordinates, checks bounds and uniqueness, and independently checks parity for the negative fixtures.

These are synthetic regression cases. Their solve rate says nothing about player difficulty or the speed of a full cut search. The commercial game, its assets, production solver and campaign data remain separate.

## License

[MIT](LICENSE) covers the original code, documentation and fixtures in this repository. Three.js retains its own [MIT license](https://github.com/mrdoob/three.js/blob/r175/LICENSE).
