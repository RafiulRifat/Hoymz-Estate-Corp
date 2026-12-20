# Homyz product review

## Original application

[Original code at 82c9800](https://github.com/RafiulRifat/Hoymz-Estate-Corp/tree/82c9800)

- The former BookingModal and server/controllers/userCntrl.js stored a property ID and date. The product scheduled viewings. It had no check-out date, overnight inventory or purchase transaction.
- server/data/Residency.json contained 19 examples across the US, Pakistan, Japan and India. That file is not a current property feed.
- client/src/components/SearchBar/SearchBar.jsx rendered an inert search button. Property filters covered free text. The prior booking route accepted identity from the request body, and allBookings lacked a login check in server/routes/userRoute.js.
- The deployed homepage repeatedly returned HTTP 500 from /api/residency/allresd during review. The earlier Auth0 configuration returned a callback mismatch. The original homepage displayed unsupported customer, product and award counters.

## Benchmarks and changes

| Reference | Applied to Homyz |
| --- | --- |
| [Zillow search](https://www.zillow.com/learn/zillow-advanced-search/) and [home comparison](https://www.zillow.com/learn/home-comparison-tool-zillow-app/) | Search by location, budget, rooms and type, compare three candidates, open maps and share URLs. |
| [Redfin tour scheduling](https://support.redfin.com/hc/en-us/articles/360001432232-Scheduling-a-Tour) | Choose date, local slot, in-person or video, private note, approval, rescheduling and cancellation. |
| [Property Finder saved searches](https://help.propertyfinder.ae/hc/en-us/articles/38847901686418-Search-alerts-and-saved-properties-on-Property-Finder) | Reopen saved filters, see current result counts and keep a personal shortlist. No automatic notifications. |

The release prioritizes discovery and trustworthy booking states. Visitors can distinguish illustrative data from member listings, and requests from confirmed appointments. See [usage and limits](README.md).
