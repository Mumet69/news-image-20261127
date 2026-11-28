[![make.fun](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127)
[![Rank](https://make.fun/badge/news-image-20261127/Mumet69/news-image-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127)
[![Reward](https://make.fun/badge/news-image-20261127/Mumet69/news-image-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127)

# news-image-20261127 — THE WORLD, Friday 27 November 2026

A newspaper front page summing up Friday 27 November 2026's world news in one
image, drawn from scratch in code: `main.ts` (Node 22, standard library only)
renders a 1024×1024 PNG with its own PNG encoder, canvas and 5×7 bitmap font.

Lead story: the drone strike on Kuwait that killed two Italian workers, which
Iran denies. Also covered: Gaza, the Netanyahu corruption trial, Ukraine and
the US F-16 support package, Kim Jong Un's nuclear vow, UK migration, the
Bangkok refinery fire, the Gukesh–Sindarov world championship draw, and the
markets.

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Writes `out/entry.png` (1024×1024 PNG). Deterministic: two runs produce
byte-identical output.

## License

MIT — see [LICENSE](LICENSE).

---
Built with make.fun — ref x8txzvb2
