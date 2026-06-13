# Company Portal Research

This note tracks the companies that still need provider-backed search or a dedicated adapter.

## Moved To Direct ATS

| Company | Platform | Status |
| --- | --- | --- |
| Automattic | Greenhouse | Verified via `boards-api.greenhouse.io/v1/boards/automatticcareers/jobs` |
| Buffer | Ashby | Verified via `api.ashbyhq.com/posting-api/job-board/buffer` |

## Still Provider-Backed

| Company | Observed portal | Best next integration |
| --- | --- | --- |
| Uber | Custom careers site | Keep SerpApi unless a stable public API is found |
| Microsoft | Eightfold-style careers app | Build Eightfold adapter if public search API is confirmed |
| Google | Google custom careers app | Keep SerpApi; no stable public JSON endpoint confirmed |
| Palo Alto Networks | Workday markers, exact CXS not confirmed | Discover exact Workday tenant/site or keep SerpApi |
| Cisco | Phenom careers site | Build Phenom adapter |
| JPMorgan Chase | Oracle Cloud markers | Build Oracle Recruiting Cloud adapter |
| London Stock Exchange Group | Workday markers, exact CXS not confirmed | Discover exact Workday tenant/site or keep SerpApi |
| Goldman Sachs | Custom careers site | Keep SerpApi until stable endpoint is confirmed |
| Morgan Stanley | Custom careers site | Keep SerpApi until stable endpoint is confirmed |
| Meta | Custom careers site | Keep SerpApi until stable endpoint is confirmed |
| Apple | Custom jobs site; public API probe returned unauthorized | Keep SerpApi |
| Netflix | Eightfold careers site | Build Eightfold adapter |
| Oracle | Oracle Recruiting Cloud | Build Oracle Recruiting Cloud adapter |
| Intuit | Custom careers site | Keep SerpApi until stable endpoint is confirmed |
| Flipkart | Custom careers site | Keep SerpApi until stable endpoint is confirmed |

## Recommended Adapter Roadmap

1. Oracle Recruiting Cloud adapter for Oracle and JPMorgan Chase.
2. Phenom adapter for Cisco.
3. Eightfold adapter for Netflix and possibly Microsoft.
4. Workday discovery pass for Palo Alto Networks and LSEG.
