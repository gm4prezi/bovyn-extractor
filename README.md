# BOVYN Extractor

A prop-firm selection tool for futures traders. It scores 12+ proprietary trading firms across 9 weighted dimensions and recommends the best-fit funded account for a trader's capital, risk tolerance, and payout goals.

## Features

- **Ranking engine.** Every firm scored across 9 weighted dimensions (trust, survivability, payout speed, rule strictness, algo-friendliness, scaling, cost, platform, and reset economics), re-rankable by what a given trader actually cares about.
- **Side-by-side comparison.** Compare any firms head to head on rules, pricing, and payout terms.
- **Goal planner.** Reverse-calculates an optimal firm stack from a cash target and a deadline: how many accounts, at what size, to hit the goal.
- **Firm profiles.** Per-firm rule flags such as news blackout, manual-journal requirement, full-auto allowed, and API access.

## Tech

Vanilla JavaScript, HTML, and CSS. No build step and no backend. Roughly 5k lines. The scoring model and firm data live in `app.js`; `generate-review.js` produces the per-firm review content.

## Run

```bash
# any static server, for example:
npx serve .
# or simply open index.html in a browser
```

## Note

The evaluation is opinionated and reflects independent research. Prop-firm rules and payout terms change often. Do your own due diligence before funding any account.

## License

MIT. See [LICENSE](LICENSE).
