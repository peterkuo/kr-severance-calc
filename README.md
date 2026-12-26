# Korea Severance & Weekly Holiday Pay (`kr-severance-calc`)

An offline-first, zero-upload statutory reference calculator for South Korea (**KR**, `v001 · Beta`):

- **Severance Pay (퇴직금 검산)**: Computes statutory Korean severance pay from 3-month calendar-day average wage (`89–92` days), `3/12` proration of annual bonuses and prior-year unused annual leave allowance, 1-day ordinary wage comparison, and 1-year / 15h-per-week eligibility checks.
- **Weekly Holiday Allowance Audit (주휴수당 감사)**: Calculates statutory paid weekly holiday hours and pay for 15h+ weeks (`(hours / 40) × 8 × rate`, capped at 8h), benchmarks against the **2026 MOEL minimum wage (₩10,320/hr)**, and audits actual weekly pay for potential underpayment.

> **Disclaimer**: For local reference only; not formal legal, labor, or tax advice.

## Live & Offline Use

- Live site (after publication): `https://peterkuo.github.io/kr-severance-calc/`
- Public directory: [TaiOne Web Apps](https://peterkuo.github.io/webApps/) (`data-region="KR"`)
- Offline single-file HTML: use **Ctrl+S / ⌘S** or **? → Download offline HTML** to save `offline.html`.
- Local privacy: All inputs stay in your browser (`localStorage` + optional `#` hash sharing). Nothing is uploaded.

## Page Views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/kr-severance-calc/` with no URL parameters, fragments, or user input. Local previews and downloaded `offline.html` files never send analytics requests.

## Development

Use Node.js 22.15+ or 24+ and Git from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author & License

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
