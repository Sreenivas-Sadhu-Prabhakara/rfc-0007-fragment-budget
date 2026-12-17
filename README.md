# Message Split Budget

Calculate fragment byte ranges, four-byte overhead per message, and total buffer allocation for a user-supplied byte count or modern UTF-8 sample. Show the 1006/1007-byte boundary and memory slack separately from transmission overhead.

[Open the utility](https://sreenivas-sadhu-prabhakara.github.io/rfc-0007-fragment-budget/) · [Source repository](https://github.com/Sreenivas-Sadhu-Prabhakara/rfc-0007-fragment-budget) · [Official RFC 7](https://www.rfc-editor.org/rfc/rfc7.txt)

## Community benefit

See how splitting one piece of data adds repeated headers and uses fixed-size buffers. Intended audience: Students, educators and people learning why small messages consume extra space.

## Run and test

Serve this directory with `python3 -m http.server 8000`, then open http://localhost:8000.
Use Node 22 or later to run `node --test`. No install or build step is needed.
The site has no runtime dependencies, tracking, storage, external scripts or fonts.
Inputs stay in this tab; reload resets state. All interactive features work offline after the modules load. This is not an offline-reload cache. External source links still require connectivity.

## Evidence and interpretation

II-1-2 Output message processing (pp. 2–3): 16-bit heading, 16-bit marking, (8080−32)/8 = 1006-byte text limit and splitting longer text. II-3-1 Buffers (p. 4): 1010-byte maximum message and proposed 1024-byte buffers.

Use the RFC 7 arithmetic exactly, including 8080 bits for heading+marking+text in this document. Sequential byte slicing is a display convention, not a reassembly protocol. Empty input yields zero messages by application choice. UTF-8 is labelled modern, not the proposed EBCDIC-to-ASCII conversion; multibyte characters can cross byte ranges. Max input 1,006,000 bytes; no binary headers, continuation flag, checksum, padding or actual sends. Distinguish total buffers if all fragments are staged at once from reusable ring capacity.

This is original educational arithmetic based on RFC 7, not a packet encoder. Zero bytes produce zero messages by tool policy. The text mode uses modern UTF-8, not the RFC’s proposed EBCDIC-to-ASCII conversion. Ranges are a visual slicing convention; no continuation flag, reassembly scheme, wire order, hardware padding or delivery behavior is invented. The spare-bit continuation idea is only a suggestion in the source. RFC 7 is an acknowledged reconstruction of partially illegible originals.

Official status is **UNKNOWN**, not HISTORIC. This is a historical proposal, not a current Internet standard. Official [metadata](https://www.rfc-editor.org/rfc/rfc7.json) lists no formal updating or obsoleting RFCs. [Errata search](https://www.rfc-editor.org/errata_search.php?rfc=7) reported no matching records at review (2026-12-17 23:33:10 UTC); that does not certify an error-free source. [Status page](https://www.rfc-editor.org/info/rfc7).

Source format: txt. Original source SHA-256: `62598ffa96ad84a0da3b2cb2d4c66d45b7c1c965580636b784713bd7c9c37df9`.
All seven cached text pages and the reconstructed diagrams were reviewed.

## Try it

Compare 1,006 and 1,007 bytes. The second input needs two messages: 8 overhead bytes, 2,048 allocated buffer bytes and 1,033 unused bytes. Try zero, then an emoji. Why are memory slack and transmitted overhead different?

## Publishing and contributing

Prepared for the deterministic daily runner, which runs tests and handles repository creation and GitHub Pages publication. This utility has not been published by the build agent. Pages serves the repository root; all runtime assets use relative paths. `.nojekyll` disables Jekyll. `ci/test.yml` is an inactive optional Actions template, kept outside `.github/workflows` for the configured credential.

Report issues with an RFC section/page and a reproducible example. [PROMOTION.md](PROMOTION.md) contains prepared sharing copy; no messages are sent automatically. Original code and reading notes are MIT licensed; referenced RFCs retain their own notices. Independent of the RFC Editor and IETF.
