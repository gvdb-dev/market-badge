# market-badge

Live stock exchange status badges for READMEs and dashboards.

[![NYSE status](https://gvdb.dev/badge/nyse.svg)](https://gvdb.dev/apps/marketbell/)
[![LSE status](https://gvdb.dev/badge/lse.svg)](https://gvdb.dev/apps/marketbell/)
[![HKEX status](https://gvdb.dev/badge/hkex.svg)](https://gvdb.dev/apps/marketbell/)
[![SGX status](https://gvdb.dev/badge/sgx.svg)](https://gvdb.dev/apps/marketbell/)

These are live. Holidays, half days, lunch breaks and daylight saving are all taken into account, so you may also see:

![SGX lunch break, reopens 13:00 SGT](samples/lunch.svg)
![HKEX holiday, opens Monday 09:30 HKT](samples/holiday.svg)
![Nasdaq pre-market, opens 09:30 ET](samples/pre.svg)

## Status

Beta, and live at `gvdb.dev/badge`.

## Use

```markdown
[![NYSE status](https://gvdb.dev/badge/nyse.svg)](https://gvdb.dev/apps/marketbell/)
```

```html
<a href="https://gvdb.dev/apps/marketbell/"><img src="https://gvdb.dev/badge/nyse.svg" alt="NYSE status"></a>
```

| Exchange | Badge | Now |
| --- | --- | --- |
| New York Stock Exchange | `nyse.svg` | ![NYSE status](https://gvdb.dev/badge/nyse.svg) |
| Nasdaq | `nasdaq.svg` | ![Nasdaq status](https://gvdb.dev/badge/nasdaq.svg) |
| London Stock Exchange | `lse.svg` | ![LSE status](https://gvdb.dev/badge/lse.svg) |
| Xetra, Frankfurt | `xetra.svg` | ![Xetra status](https://gvdb.dev/badge/xetra.svg) |
| Tokyo Stock Exchange | `tse.svg` | ![TSE status](https://gvdb.dev/badge/tse.svg) |
| Hong Kong Exchange | `hkex.svg` | ![HKEX status](https://gvdb.dev/badge/hkex.svg) |
| Singapore Exchange | `sgx.svg` | ![SGX status](https://gvdb.dev/badge/sgx.svg) |

Add `?times=off` for a shorter badge: ![NYSE open](samples/short.svg)

## Good to know

- Times are the exchange's own local time.
- A badge may be cached for up to five minutes, and expires at the next open or close. GitHub and other sites keep their own copy of images, so it can lag a little longer there.
- If the calendar is missing or has run out, the badge says "unknown". It does not guess.
- Badges show scheduled hours only, not trading halts or unplanned closures. This project is not connected with any exchange, so check with your broker before you trade.

## How it works

A Cloudflare Worker reads the sessions file published by [marketbell-data](https://github.com/gemglobalventures/marketbell-data) and draws an SVG. It has no dependencies. If an exchange's hours are wrong, please [open an issue there](https://github.com/gemglobalventures/marketbell-data/issues).

```bash
npm test          # needs Node 22 or later
npm run dev       # http://localhost:8787/badge/nyse.svg
npm run deploy    # needs access to the gvdb.dev zone on Cloudflare
```

The address of the sessions file is `DATA_URL` in `wrangler.toml`.

## Licence

MIT

---
Built by [gvdb](https://gvdb.dev). More tools for trading, libraries, makers and GTM teams at gvdb.dev.
