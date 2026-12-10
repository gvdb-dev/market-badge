# market-badge

Live stock exchange status badges for READMEs and dashboards.

![NYSE open, closes 16:00 ET](samples/open.svg)
![SGX lunch break, reopens 13:00 SGT](samples/lunch.svg)
![LSE closed, opens Monday 08:00 GMT](samples/closed.svg)
![HKEX holiday, opens Monday 09:30 HKT](samples/holiday.svg)

The badges above are still examples. Holidays, half days, lunch breaks and daylight saving are all taken into account.

## Status

Beta. The code is ready, but the `gvdb.dev/badge` address below is not live yet.

## Use

```markdown
[![NYSE status](https://gvdb.dev/badge/nyse.svg)](https://gvdb.dev/apps/marketbell/)
```

```html
<a href="https://gvdb.dev/apps/marketbell/"><img src="https://gvdb.dev/badge/nyse.svg" alt="NYSE status"></a>
```

| Exchange | Badge |
| --- | --- |
| New York Stock Exchange | `nyse.svg` |
| Nasdaq | `nasdaq.svg` |
| London Stock Exchange | `lse.svg` |
| Xetra, Frankfurt | `xetra.svg` |
| Tokyo Stock Exchange | `tse.svg` |
| Hong Kong Exchange | `hkex.svg` |
| Singapore Exchange | `sgx.svg` |

Add `?times=off` for a shorter badge: ![NYSE open](samples/short.svg)

## Good to know

- Times are the exchange's own local time.
- A badge may be cached for up to five minutes, and expires at the next open or close. GitHub and other sites keep their own copy of images, so it can lag a little longer there.
- If the calendar is missing or has run out, the badge says "unknown". It does not guess.
- Badges show scheduled hours only, not trading halts or unplanned closures. This project is not connected with any exchange, so check with your broker before you trade.

## How it works

A Cloudflare Worker reads the sessions file published by [marketbell-data](https://github.com/gemglobalventures/marketbell-data) and draws an SVG. It has no dependencies. If an exchange's hours are wrong, please report it there.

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
