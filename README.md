# Receipt Scanner

[![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Status](https://img.shields.io/badge/Status-In_Development-orange?style=for-the-badge)]()
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

> **[Visit the project website](https://receipt-scanner.mirconegri.com)**

An open-source, privacy-first mobile app that scans paper receipts, reads them with on-device OCR, and turns them into structured, searchable records — merchant, date, line items, tax, total.

Built around one hard constraint: everything — camera, OCR, parsing, storage — happens on the device. Most receipt-scanning apps default to a cloud OCR call and an account; this one doesn't have that option available even if it wanted to. No account, no backend, no analytics, fully usable offline.

**Status:** version 1.0.0 in the source (`app.json` and `src/constants.ts`); the only published release so far is the earlier `v0.1-beta` Android APK. The Settings screen, the History empty state, and the camera-permission screen are shown in the Preview screenshots below, captured on a real Android device running v0.1.0. A full capture → OCR → parse → save round trip on a real receipt has not been confirmed yet. Earlier checks of the individual pieces (the parser against realistic sample OCR text, the storage layer's SQL against a real SQLite engine, a Metro bundle export) are not reproducible from this repository: it commits no test suite, no verification scripts, and no `package.json`. See [Known Issues](#known-issues).

## Table of Contents

- [Preview](#preview)
- [Features](#features)
- [Known Issues](#known-issues)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Usage](#usage)
- [Configuration and Environment](#configuration-and-environment)
- [Roadmap](#roadmap)
- [Changelog](#changelog)
- [Contributing](#contributing)
- [License](#license)

## Preview

| ![Settings](images/settings.png) | ![History](images/history.png) |
|:--:|:--:|
| **Settings** *(v0.1.0 build — the About row now reads v1.0.0)* | **History** *(empty state)* |

| ![Camera Permission](images/camera-permission.png) | |
|:--:|:--:|
| **Camera Permission** | *(Home, Scanner, Review, Details — screenshots not yet captured)* |

## Features

### Home

- Monthly spend summary card
- Primary "Scan Receipt" call to action
- Recent receipts (last 5), tapping through to full details
- Empty state on first launch, "See all" link through to History once there's at least one receipt

### Scanner

- Full-screen camera preview with an animated violet corner-bracket frame
- Live status text through capture → OCR → processing states
- Manual capture rather than continuous edge detection (see Design Decisions below)
- A clear, on-brand camera-permission screen, including what happens if access is denied
- "Processed on device" privacy indicator visible on the camera screen

### Scan Review

- Merchant, date, currency, subtotal, tax, and total shown with a confidence badge — *Detected*, *Needs review*, or *Edited* once changed (line items have no badge)
- Inline editing of merchant, date, currency, item names/prices, subtotal, tax, and total; the parsed address, time, receipt number, and discount are carried through to the saved record but are not editable on this screen
- Flags when the line items don't add up to the entered total
- Items can be edited or removed individually before saving

### Receipt Details

- Full read view of a saved receipt
- Inline edit mode for merchant, date, and item names/prices
- Delete with a confirmation prompt

### History

- Search by merchant or by the stored raw OCR text (the search box is labelled "Search by merchant", but the query matches both)
- Sort by date, total, or merchant (always descending in the current UI)
- Pull-to-refresh
- Distinct empty states for "no receipts yet" vs. "no search matches"

### Settings

- Currency picker (EUR / USD / GBP / CHF)
- Plain-language privacy explanation
- Saved-receipt count and a "Clear all receipts" action, with confirmation
- About section with version number and a link to source and license

### General

- Fully on-device — no account, no backend, no analytics, works offline
- Single dark theme by design, not an unfinished light mode (see Design Decisions below)
- English UI; the parser itself recognizes both English and Italian receipt vocabulary, since the language printed on a receipt and the app's interface language are different concerns

### Design Decisions

**Why on-device ML Kit instead of a cloud OCR API?** Privacy is the whole premise of this app, not a feature bullet point — a cloud OCR call was never on the table regardless of any accuracy tradeoff, since it would mean a receipt's contents leaving the device.

**Why manual capture instead of live continuous scanning?** Real-time document edge detection needs frame-by-frame computer vision (`react-native-vision-camera` + frame processors), which adds a large native surface that's hard to get right without a device to test against. Position-and-tap is simpler, more reliable, and is how most receipt-scanner apps actually work day to day.

**Why React Native's built-in `Animated` API instead of `react-native-reanimated`?** Reanimated needs its own native build step and worklet configuration. `Animated` ships with core React Native, needs no extra native setup, and was the safer choice to build without a device attached to verify the config against.

**Why does the parser handle Italian receipt vocabulary when the app's UI is English-only?** The UI language and the language printed on a physical receipt are different concerns. The parser recognizes both without it affecting the interface.

**Why SQLite instead of a simpler key-value store?** Receipts need real queries — search by merchant, sort by date or total, sum a month's spending — that a flat key-value store makes awkward. `expo-sqlite` gives that for free.

**Why does the parser return `null` instead of guessing a value it isn't confident about?** An invented total or date is worse than an empty field — a wrong-but-confident-looking number is the kind of error a user won't think to double check. The review screen is where a human confirms it, not the parser.

**Why no light theme?** The dark navy / violet look isn't a color scheme bolted onto the app — it's the whole visual identity, down to the scanner glow. A half-built light mode would dilute that rather than extend it.

## Known Issues

- **Not yet confirmed:** a full capture → OCR → parse → save round trip on a real receipt. The individual-piece checks mentioned in earlier versions of this README (parser against sample OCR text, storage SQL against a real SQLite engine, a Metro bundle exported for iOS and Android) are not reproducible from this repository — no tests, scripts, or `package.json` are committed — so treat them as past manual checks, not as a verification suite you can rerun.
- The Home "Spent this month" total sums receipt totals regardless of each receipt's currency and displays the sum in the Settings currency, with no conversion; receipts with no detected date are excluded from the sum.
- The captured photo itself is not saved: only the extracted fields and the raw OCR text are stored.
- No live/continuous receipt edge detection — capture is manual (position, then tap). See Design Decisions above.
- Parsing is heuristic/keyword-based; unusual layouts (handwritten, extremely faded, non-tabular item formats) will likely need the parser extended.
- The scanner frame's size is computed once when the scanner module loads, not reactive to window-size changes (e.g. Android split-screen).

## Tech Stack

| Dependency | Notes |
|---|---|
| Expo | App config in `app.json`; New Architecture enabled (`newArchEnabled: true`) |
| React Native | New Architecture enabled |
| TypeScript | Strict mode (`tsconfig.json`) |
| `expo-camera` | Capture only — see Design Decisions for why not `react-native-vision-camera` |
| `@react-native-ml-kit/text-recognition` | On-device OCR (Google ML Kit). Native module — requires a dev build, not compatible with Expo Go |
| `expo-sqlite` | Sole persistence layer |
| React Navigation | `@react-navigation/native`, native-stack + bottom-tabs |
| `@expo/vector-icons` | Ionicons throughout the UI |
| `expo-status-bar` | Light status bar over the dark theme |
| `expo-splash-screen` | Splash screen plugin configured in `app.json` |
| `react-native-gesture-handler` | Root view wrapper in `App.tsx` |
| `react-native-safe-area-context` | Safe-area provider and insets |
| React's built-in `Animated` API | Used instead of `react-native-reanimated` — see Design Decisions |
| `eslint-config-expo` | Flat ESLint config in `eslint.config.js` (dev tooling; not runnable until a `package.json` is committed) |

No dependency versions are listed here: this repository does not commit a `package.json`, so versions are not pinned in the repo. See [Getting Started](#getting-started).

## Project Structure

```
receipt-scanner/
├── App.tsx                        # Entry point — gesture handler, safe area, root navigator
├── app.json                       # Expo config — dark UI, camera permissions, plugins
├── eslint.config.js
├── tsconfig.json                  # Strict TypeScript, extends expo/tsconfig.base
├── src/
│   ├── constants.ts               # Repo URL and APP_VERSION shown in Settings → About
│   ├── theme/tokens.ts            # Design system — color, type, spacing, radii, shadow, motion
│   ├── types/receipt.ts           # Receipt / ReceiptItem / ParsedReceipt domain model
│   ├── navigation/                # Typed root stack + bottom tabs
│   ├── screens/                   # One file per screen — see Features above
│   ├── components/
│   │   ├── ui/                    # Button, Card, Amount, Badge, EditableField, …
│   │   ├── receipt/               # ReceiptCard, ReceiptItemRow
│   │   └── scanner/               # ScannerFrame (animated), ScannerStatus
│   ├── services/
│   │   ├── ocr/                   # ML Kit wrapper
│   │   ├── parser/                # Pure text → ParsedReceipt logic
│   │   ├── storage/               # SQLite schema + repository
│   │   └── settings/              # Currency + preferences
│   ├── hooks/                     # useReceipts, useReceipt
│   └── utils/                     # Currency/date formatting, id generation, error mapping
├── assets/                        # App icon, splash screen, favicon
├── images/                        # Screenshots used in this README
├── LICENSE
├── CONTRIBUTING.md
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20+
- A physical iOS or Android device is strongly recommended — most simulators/emulators don't have a usable real camera, and this app's core feature is the camera
- No Expo account required for local development; an account is only needed for EAS Build

### Installation

```bash
git clone https://github.com/mirconegri/receipt-scanner.git
cd receipt-scanner
```

**Note:** this repository contains the app source, but no `package.json`, `eas.json`, or `scripts/` directory is committed, so `npm install`, the `npm run` checks, and the EAS build commands cannot be run from a fresh clone as-is. The source files (`App.tsx`, `src/`, `app.json`) are complete; the package manifest and build configuration still need to be added before the app can be installed and run from source. The only installable build published so far is the `v0.1-beta` Android APK on the [Releases page](https://github.com/mirconegri/receipt-scanner/releases/tag/v0.1-beta), which predates the current 1.0.0 source version.

## Usage

This app uses a native module (on-device OCR), so it **cannot run in Expo Go** — it needs a development build. A physical device is required for the camera flow; after the first build, day-to-day development can go back to `npx expo start` and reopening the app on the device you already built to.

The in-app flow is: Home → Scan Receipt (camera capture) → on-device OCR → parse → Scan Review (check and edit every extracted field) → save → History and Receipt Details for browsing, searching, and editing saved receipts.

## Configuration and Environment

No `.env` file and no API keys required — there's no backend to configure. Configuration lives in:

| File | Purpose |
|---|---|
| `app.json` | Expo metadata — app name, bundle identifier/package, dark UI style, camera permission strings, plugins |
| `src/constants.ts` | Repo URL and `APP_VERSION` (kept in sync with `app.json`) shown in Settings → About |

All receipt data is persisted via `expo-sqlite`, entirely on-device.

## Roadmap

1. **Run and fix against a real end-to-end scan** — the one thing that couldn't be verified while building this: point it at an actual receipt and see what the parser gets wrong
2. **Live receipt edge detection** — replace manual capture with real-time framing feedback
3. **Export receipts** — CSV/PDF
4. **Category tagging** and spend-by-category breakdowns
5. **Additional receipt-format locales** beyond the current English/Italian keyword sets
6. **Optional cloud backup** of the local database (opt-in, and still no receipt content ever going through a server this project runs)

## Changelog

| Version | Date | Highlights |
|---|---|---|
| `v1.0.0` | — | Current source version (`app.json`, `src/constants.ts`); not yet published as a release |
| `v0.1-beta` | Sep 2026 | First published release (Android APK) — camera capture, on-device OCR (English/Italian receipts), local SQLite storage, review/edit flow, history search/sort, settings |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to contribute.

Maintained by **Mirco Negri** — Computer Science @ UniTrento.

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
