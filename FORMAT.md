# LO2 custom puzzle format

LO2 describes the starting geometry of a square polyomino puzzle. A share code carries the board width, cut allowance, multi-fragment flag and an ordered list of colored pieces. It contains no player identity, solution or progress.

## Worked example

Here is [case 1](cases.json) before encoding.

```text
4|0|0|0.0010203031,1.000102,2.001011,3.0010011102,4.00,5.00,6.00
```

The first piece has palette index 0 and cells (0,0), (1,0), (2,0), (3,0), (3,1). The seven pieces have a combined area of 19, leaving three spare cells when the 4×4 board is full.

```text
LO2:NHwwfDB8MC4wMDEwMjAzMDMxLDEuMDAwMTAyLDIuMDAxMDExLDMuMDAxMDAxMTEwMiw0LjAwLDUuMDAsNi4wMA:e7d9088f
```

Copy this line into the import field in the [custom editor](https://3dblockpuzzle.com/editor). To inspect it offline, use `decode(code)` from [lo2.mjs](lo2.mjs).

## Canonical wire representation

1. Join four ASCII fields with the vertical bar character. Use no spaces.
2. Encode the bytes as unpadded Base64url (RFC 4648 section 5).
3. Prefix the encoded text with `LO2:`. Compute FNV-1a over the ASCII bytes of this entire prefixed string, starting at offset basis 2166136261. For each byte, XOR it into the state, then multiply by 16777619 modulo 2³².
4. Append a colon and the checksum as eight lowercase hexadecimal digits, including leading zeros. This checksum detects accidental corruption and provides no authentication.

| Field | Allowed values |
| --- | --- |
| Board width | One digit from 4 to 7. Height equals width. |
| Cut allowance | 0, 1 or 2. |
| Multi-fragment flag | 0 for a two-part split, 1 to allow three or more fragments in a cut. |
| Pieces | 2–12 tokens separated by commas. Each token is a one-digit palette index, a period and 1–10 consecutive xy digit pairs. |

The palette in index order is terracotta, apricot, honey, sage, mint, cerulean, slate, lavender, rose and plum. Color has no effect on placement.

## Geometry and validation

Coordinates are local to a piece. Each digit lies in 0–4. The x axis points right and y points down. Cells must be distinct and reachable from each other by edge adjacency. Diagonal contact alone is insufficient. For canonical output, subtract the minimum x and minimum y independently, then sort cells by y and break ties by x. Preserve the order of pieces.

The sum of piece areas must strictly exceed the square of the board width. A structurally valid code can still describe an unsolvable puzzle. The lab reads cut settings but evaluates only whole-piece placements.

The reference reader trims outer whitespace, rejects strings longer than 600 characters after trimming, checks the envelope and checksum before parsing fields, accepts uppercase checksum digits and normalizes translated shapes. It requires canonical unpadded Base64url. The `wrap(raw)` helper only frames a payload. Call `decode` to validate the result.
