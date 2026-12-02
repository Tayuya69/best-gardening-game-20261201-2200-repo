# Lunaria — Moonlit Rooftop Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Tayuya69/best-gardening-game-20261201-2200-repo/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Tayuya69/best-gardening-game-20261201-2200-repo/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Entry for the make.fun bounty: https://make.fun/bounty/best-gardening-game-20261201-2200

A complete original gardening game that runs offline in a desktop browser from
static files. You are a rooftop gardener tending moonlit beds through a 28-day
season: plant Moonpetal, Sunberry and rare Starcarrot seeds, water them with
your watering can, harvest ripe crops for coins, squash aphid swarms before
they wither a bed, and chain harvests into combos. Fill Moon Market orders
each day for bonus coins, shield crops with aphid spray (it also clears
withered beds so they can be replanted), and mind the seasons — Summer grows
crops 30% faster but dries beds out fast, Autumn swarms aphids more often,
Winter slows growth down. Rain waters your beds for free; the season ends
after Day 28 with a final harvest total.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Mouse and keyboard both work: click a seed to plant it, click a bed with the
watering can to water it, click a glowing READY bed to harvest. Keys: `1-3`
pick seeds, `W` watering can, `S` aphid spray (shields a crop for 15s, clears
a withered bed), `B` buy a seed, arrow keys + `Enter` to work a bed, `M`
mute, `R` restart after the season ends.

Screenshot states (fixed seed, deterministic): `?shot=start`,
`?shot=play`, `?shot=pest`, `?shot=end`.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output dir and writes `dossier.json` with the vendored make.fun
library (`vendor/makefun-game.ts`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
