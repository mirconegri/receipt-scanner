# Contributing to Receipt Scanner

Corrections and improvements are welcome — especially parser fixes for receipt layouts it currently misreads.

## How to contribute

1. Fork the repository.
2. Create a branch for your change (`git checkout -b feature/your-feature`).
3. Commit your changes with a clear message in English.
4. Open a Pull Request describing what you changed and how you tested it.

For bugs or feature ideas, open an [Issue](https://github.com/mirconegri/receipt-scanner/issues).

## Guidelines

- A parser change should be tested against realistic sample OCR text, and ideally add a new sample receipt that exercises whatever you changed.
- Don't invent a value the OCR/parser didn't confidently detect — return `null` and let the review screen ask the user. A wrong-but-confident-looking number is worse than an empty field.
- Keep everything on-device: no network calls, no accounts, no analytics. Any change that sends receipt content anywhere does not belong in this app.
- Note that this repository does not currently commit a `package.json`, a test suite, or a `scripts/` directory, so lint, typecheck, and any automated checks cannot be run from a fresh clone until the package manifest is added. Say in your Pull Request how you verified the change instead.
- Keep the version in sync: `expo.version` in `app.json` and `APP_VERSION` in `src/constants.ts` must match.
