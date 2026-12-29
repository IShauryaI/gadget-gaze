# Gadget Gaze

[![Tests](https://github.com/IShauryaI/gadget-gaze/actions/workflows/test.yml/badge.svg)](https://github.com/IShauryaI/gadget-gaze/actions/workflows/test.yml)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)

A website to search and compare phones, built with React and TypeScript. The phone data is a small sample of eight phones that ships with the site, so it needs no server.

## Screenshots

![Two phones side by side. The better number wins each row.](docs/screenshots/compare.png)

*Two phones side by side. The better number wins each row.*

| | |
| --- | --- |
| ![Search and filters](docs/screenshots/search.png)<br>Search and filters | ![A typing mistake gets a suggestion](docs/screenshots/spelling.png)<br>A typing mistake gets a suggestion |

## What it does

- **Search** by brand, model, chip, camera or feature, or with a price limit such as `phones under $800`
- **Fix spelling:** `samsng galxy` suggests "samsung galaxy", using edit distance
- **Suggest** phones and features while you type
- **Filter** by brand, price, charging, battery size and screen speed, and sort the results
- **Compare** two phones side by side and see which one wins on price, battery, camera, screen and memory
- **Read page text:** paste any text to pull out emails, phone numbers, links and the most used words

Chips are only ranked against others of the same family. A17 and Snapdragon 8 Gen 3 use different numbers, so the site calls that a tie.

## Run it

You need Node.js 20 or newer.

```bash
git clone https://github.com/IShauryaI/gadget-gaze.git
cd gadget-gaze
npm install
npm run dev
```

Open the address shown in the terminal.

## Test it

```bash
npm test
```

There are 12 tests for search, filters, spelling, compare, photos and the text reader.

## Folders

| Folder | What is inside |
| --- | --- |
| `src/pages` | Phone list, compare and phone detail pages |
| `src/utils/searchUtils.ts` | Search, spelling and compare rules |
| `src/utils/webcrawler` | Text reader |
| `src/utils/mockData.ts` | The sample phones |

## Limits

Search counts in the sample data are made up. Prices are launch prices.

## Photos

Six photos come from Wikimedia Commons and are cropped. Each one is credited with its licence at the bottom of the site. There was no free photo of the OnePlus 12 and the Motorola Edge 40 Pro, so those two are drawings.

## Team

A group project. Shaurya wrote the crawler and text analysis parts, and Aiswariya wrote the spelling checker.
