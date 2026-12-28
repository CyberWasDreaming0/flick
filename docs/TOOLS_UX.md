# Making every tool easy to understand

Status: **the pilot is done and waits for the owner's OK.** Eight tools have the new page. The other 628 still have the old one and work as before.

## What the old pages got wrong

From looking at 30 tools of every kind at 1280 and 390 px wide.

1. **One page for every job.** A loan calculator, a bill and a PDF merger all had the same input, options, Run and Result blocks.
2. **"Run" says nothing.** The button did not name the task, and on phones it was often below the fold.
3. **Results were hard to spot.** Calculators answered in a block of code-style text. File tools buried the one useful fact ("pages: 5", "saved: 0%") in small grey chips.
4. **Options were shown as stored.** "Max width (0 = keep)", "Items, one per line: name | quantity | price", and the first six options visible whatever they were.
5. **Documents opened filled with a made-up shop or employee**, which could end up on a real bill.
6. **The Background Remover asked about models first.** Quality modes, cut-off and softness came before the photo.
7. **The feedback button was small grey text**, and on phones it was inside the menu.

Broken things found on the way:

| Problem | State |
|---|---|
| Merge PDF scrolled sideways by 180 px on a phone once it had a result | fixed |
| Short PDFs showed "Preview unavailable for this PDF" (seen on Salary Slip): the preview asked for pages that do not exist | fixed for all tools |
| The Image Compressor example saved 0% | fixed |
| EMI heading started with a small letter | fixed |
| Merge PDF, Image Compressor and others told people to "Run it" in the search text | fixed for the pilot |
| Two Image Compressor answers were wrong: they said a PNG never stays a PNG | fixed |
| Contrast Checker cannot run its own example | open, for its category |
| PDF to Images, previews and other tools that draw PDF pages: embedded fonts came out as wrong letters or not at all | fixed at the source (`pdfjs.ts`), with a browser test |
| Password Strength Checker said "Fair" for a password that falls in 3 seconds | fixed, with a test |
| `tranche5.spec` "XML to JSON" fails now and then (4 of 60 runs on the untouched build) | open, was there before |

## How it works now

- `packages/core/src/types.ts`: `ToolDefinition.ui` (layout, button name, words), `OptionField.ui` (control, unit, help, group, required, more, showIf) and `ToolOutput.view` (answer, verdict, list, headline). All optional. `text`, `files` and `meta` did not change, so workflows and the wheel are unaffected.
- `packages/tools/src/ui/<category>.ts`: one entry per tool. A tool with an entry gets the new page; without one it keeps the old page. Option keys and defaults are never changed here, so presets and saved links keep working.
- `packages/tools/src/ui/layouts.ts`: the layout of all 636 tools. `ui.test.ts` fails if a tool is missing, listed twice, or disagrees with its entry.
- `apps/web/src/components/tool/`: `use-session.ts` (behaviour), `fields.tsx` (controls), `results.tsx`, `page.tsx` (layouts), `after.tsx` (feedback question, errors, next steps).

To move a tool: add its entry, give it a `view` if a plain text result is not enough, run `pnpm --filter @flick/tools gen:manifest`, then fix its steps in `apps/web/src/lib/seo`.

## Try-out by a fresh agent

An agent that knew nothing about the design did one task in each pilot tool, going only by what was on screen. It finished all eight. **This is not user testing**: it is a model, using scripts and screenshots.

| It got stuck on | What changed |
|---|---|
| Garbled or blank PDF previews | the font fault above |
| An old password or EMI could be copied just after a change | Copy waits and the old result dims until the new one is there |
| "ABC", "123", "#$&" | Capitals, Numbers, Symbols |
| "How many at once" hidden under More settings | now visible |
| JSON error below the fold on a phone, its marker out of line, no mention of the extra comma | shorter input box, fixed-width marker, plain wording |
| The bill total was rounded without saying so | "Rounded from ₹52.50" next to the total |
| Two WebP choices that sounded the same | "Pick for me: WebP where possible" and "WebP" |
| "Pick a mode" pointed at nothing on screen | names More settings and Quality |
| "Fair" for a weak password, advice that missed the cause | new thresholds, tips match the problems |

Left as it is: the coffee card opens 2.5 seconds after the first visit, before there is a result, and covers the bottom of a phone screen. When to ask is the owner's choice.

## Not tested

- The 94 MB and 451 MB background models: the test machine cannot reach Hugging Face. Only the 42 MB model ran for real. The larger ones were checked up to the download and its fallback.
- Safari, Firefox, the desktop app and real phones. Everything ran in Chromium.
- There is no search data in this repository, so the search copy is based on clear wording, not on volumes.

## The layouts

- **file**: a big drop area, then files on the left and the result on the right.
- **visual**: the picture or page is the main thing, with a live preview. *Not in the pilot, so it still uses the file layout as a stand-in and has to be built first.*
- **text**: two boxes side by side, live.
- **calculator**: a few inputs, one large answer, the breakdown below.
- **generator**: the result first, "Make another" next to Copy.
- **document**: a form in sections with a live preview. A marked sample is shown until the person types; it cannot be downloaded.
- **check**: the verdict first, then why, then how to fix it.
- **lookup** (added to the seven): six reference lists such as HTTP status codes, which only need a search box. *Not built yet.*
- **editor**: the 13 tools with their own full screen.

| Layout | Tools |
|---|---|
| file | 106 |
| visual | 120 |
| text | 148 |
| calculator | 109 |
| generator | 39 |
| document | 22 |
| check | 73 |
| lookup | 6 |
| editor | 13 |
| **Total** | **636** |

### developer (89)

| Tool | Id | Layout | Page |
|---|---|---|---|
| JSON Formatter | `json-formatter` | text | **new** |
| Base64 Encode / Decode | `base64` | text | old |
| URL Encode / Decode | `url-encoder` | text | old |
| HTML Entities | `html-entities` | text | old |
| UUID Generator | `uuid-generator` | generator | old |
| JWT Decoder | `jwt-decoder` | check | old |
| Regex Tester | `regex-tester` | check | old |
| Timestamp Converter | `timestamp-converter` | calculator | old |
| Text Diff | `text-diff` | check | old |
| YAML ⇄ JSON | `yaml-json` | text | old |
| Number Base Converter | `number-base-converter` | calculator | old |
| Regex Patterns | `regex-patterns` | lookup | old |
| Base64 Decoder | `base64-decoder` | text | old |
| URL Decoder | `url-decoder` | text | old |
| HTML Encoder | `html-encoder` | text | old |
| HTML Decoder | `html-decoder` | text | old |
| Nano ID Generator | `nano-id-generator` | generator | old |
| SQL Formatter | `sql-formatter` | text | old |
| SQL Minifier | `sql-minifier` | text | old |
| XML Formatter | `xml-formatter` | text | old |
| XML Validator | `xml-validator` | check | old |
| YAML Formatter | `yaml-formatter` | text | old |
| Cron Expression Helper | `cron-expression-helper` | calculator | old |
| HTTP Status Codes | `http-status-codes` | lookup | old |
| MIME Type Lookup | `mime-type-lookup` | lookup | old |
| User-Agent Inspector | `user-agent-inspector` | check | old |
| Browser Info | `browser-info` | check | old |
| Hex Encoder | `hex-encoder` | text | old |
| Hex Decoder | `hex-decoder` | text | old |
| Text to Binary Converter | `text-binary-converter` | text | old |
| Text to ASCII Codes | `text-ascii-codes` | text | old |
| Text to Octal Converter | `text-octal-converter` | text | old |
| Unicode Escape Converter | `unicode-escape-converter` | text | old |
| Text to Unicode Code Points | `text-unicode-code-points` | text | old |
| Base32 Encode / Decode | `base32-encode-decode` | text | old |
| ROT13 | `rot13` | text | old |
| Morse Code Translator | `morse-code-translator` | text | old |
| Unicode Character Inspector | `unicode-character-inspector` | check | old |
| URL Parser | `url-parser` | check | old |
| URL Cleaner | `url-cleaner` | text | old |
| UTM Cleaner | `utm-cleaner` | text | old |
| Query String Builder | `query-string-builder` | text | old |
| Query String Parser | `query-string-parser` | text | old |
| UTM Link Builder | `utm-link-builder` | generator | old |
| cURL Converter | `curl-converter` | text | old |
| cURL Generator | `curl-generator` | generator | old |
| fetch() Code Generator | `fetch-code-generator` | text | old |
| Axios Code Generator | `axios-code-generator` | text | old |
| HTTPie Command Generator | `httpie-command-generator` | text | old |
| HTTP Headers Reference | `http-headers-reference` | lookup | old |
| Git Command Reference | `git-command-reference` | lookup | old |
| ASCII Table | `ascii-table` | lookup | old |
| Gitignore Generator | `gitignore-generator` | document | old |
| Conventional Commit Builder | `conventional-commit-builder` | document | old |
| Git Branch Name Generator | `git-branch-name-generator` | generator | old |
| SemVer Calculator | `semver-calculator` | calculator | old |
| SemVer Parser | `semver-parser` | check | old |
| GitHub URL Parser | `github-url-parser` | check | old |
| SQL INSERT Generator | `sql-insert-generator` | text | old |
| SQL IN Clause Generator | `sql-in-clause-generator` | text | old |
| Regex Escape | `regex-escape` | text | old |
| Regex Splitter | `regex-splitter` | text | old |
| Regex Match Extractor | `regex-match-extractor` | text | old |
| chmod Calculator | `chmod-calculator` | calculator | old |
| HTML Formatter | `html-formatter` | text | old |
| HTML Minifier | `html-minifier` | text | old |
| CSS Formatter | `css-formatter` | text | old |
| CSS Minifier | `css-minifier` | text | old |
| JWT Generator / Signer | `jwt-signer` | text | old |
| Subnet / CIDR Calculator | `subnet-cidr-calculator` | calculator | old |
| Subnet Splitter | `subnet-splitter` | calculator | old |
| IP Range to CIDR | `ip-range-to-cidr` | calculator | old |
| IPv6 Calculator | `ipv6-calculator` | calculator | old |
| IP Address Converter | `ip-address-converter` | calculator | old |
| Code to Image | `code-to-image` | visual | old |
| Card Number Validator (Luhn) | `luhn-checker` | check | old |
| JSON to Go Struct | `json-to-go` | text | old |
| JSON to Python Dataclass | `json-to-python` | text | old |
| JSON to Swift Codable | `json-to-swift` | text | old |
| JSON to Kotlin Data Class | `json-to-kotlin` | text | old |
| Open Graph Tag Generator | `open-graph-generator` | document | old |
| Meta Tag Generator | `meta-tag-generator` | document | old |
| Robots.txt Generator | `robots-txt-generator` | document | old |
| .env File Formatter | `env-file-formatter` | text | old |
| SVG to React Component | `svg-to-jsx` | text | old |
| Content Security Policy Builder | `csp-builder` | document | old |
| XML to JSON | `xml-to-json` | text | old |
| JSON to XML | `json-to-xml` | text | old |
| CSV to Markdown Table | `csv-to-markdown-table` | text | old |

### data (44)

| Tool | Id | Layout | Page |
|---|---|---|---|
| JSON to CSV | `json-to-csv` | text | old |
| CSV to JSON | `csv-to-json` | text | old |
| CSV Studio | `csv-studio` | text | old |
| JSON Studio | `json-studio` | text | old |
| CSV Analyzer | `csv-analyzer` | check | old |
| CSV Cleaner | `csv-cleaner` | text | old |
| CSV Charts | `csv-charts` | visual | old |
| Duplicate Row Finder | `duplicate-row-finder` | check | old |
| Missing Value Analyzer | `missing-value-analyzer` | check | old |
| Column Splitter | `column-splitter` | text | old |
| Column Merger | `column-merger` | text | old |
| Sort & Filter Data | `sort-filter-data` | text | old |
| JSON Validator | `json-validator` | check | old |
| JSON Viewer | `json-viewer` | text | old |
| JSON Schema Generator | `json-schema-generator` | text | old |
| JSON Diff | `json-diff` | check | old |
| TSV to CSV | `tsv-to-csv` | text | old |
| CSV to TSV | `csv-to-tsv` | text | old |
| CSV Delimiter Converter | `csv-delimiter-converter` | text | old |
| CSV Validator | `csv-validator` | check | old |
| CSV Formatter | `csv-formatter` | text | old |
| Statistics Calculator | `statistics-calculator` | calculator | old |
| Standard Deviation Calculator | `standard-deviation-calculator` | calculator | old |
| Percentile Calculator | `percentile-calculator` | calculator | old |
| JSON Minifier | `json-minifier` | text | old |
| JSON Sort Keys | `json-sort-keys` | text | old |
| JSON Flatten | `json-flatten` | text | old |
| JSON Unflatten | `json-unflatten` | text | old |
| JSON Escape | `json-escape` | text | old |
| JSON Unescape | `json-unescape` | text | old |
| JSONPath Tester | `jsonpath-tester` | text | old |
| JSON to TypeScript | `json-to-typescript` | text | old |
| CSV to SQL INSERT | `csv-to-sql-insert` | text | old |
| JSON to SQL INSERT | `json-to-sql-insert` | text | old |
| Mock Data Generator | `mock-data-generator` | generator | old |
| Mock JSON Generator | `mock-json-generator` | generator | old |
| Mock CSV Generator | `mock-csv-generator` | generator | old |
| CSV to Excel | `csv-to-excel` | text | old |
| Excel to CSV | `excel-to-csv` | file | old |
| Compare Two CSVs | `csv-compare` | check | old |
| Transpose CSV (Rows to Columns) | `csv-transpose` | text | old |
| Unpivot CSV (Wide to Long) | `csv-unpivot` | text | old |
| CSV Group By and Pivot | `csv-group-by` | text | old |
| Join Two CSVs (VLOOKUP) | `csv-join` | file | old |

### security (23)

| Tool | Id | Layout | Page |
|---|---|---|---|
| Hash Generator | `hash-generator` | text | old |
| Password Generator | `password-generator` | generator | **new** |
| Secret Key Generator | `secret-key-generator` | generator | old |
| Encrypt Text | `encrypt-text` | text | old |
| Decrypt Text | `decrypt-text` | text | old |
| Passphrase Generator | `passphrase-generator` | generator | old |
| Random String Generator | `random-string-generator` | generator | old |
| EXIF Viewer | `exif-viewer` | check | old |
| EXIF Remover | `exif-remover` | file | old |
| Text Redactor | `text-redactor` | text | old |
| Token Inspector | `token-inspector` | check | old |
| Random Hex Generator | `random-hex-generator` | generator | old |
| Random Base64 / Key Generator | `random-base64-key-generator` | generator | old |
| PIN Generator | `pin-generator` | generator | old |
| Encrypt File | `encrypt-file` | file | old |
| Decrypt File | `decrypt-file` | file | old |
| 2FA Code Generator (TOTP) | `totp-generator` | generator | old |
| Key Pair Generator | `key-pair-generator` | generator | old |
| SSH Key Generator | `ssh-key-generator` | generator | old |
| RSA Key Generator | `rsa-key-generator` | generator | old |
| Privacy Risk Scanner | `privacy-risk-scanner` | check | old |
| Password Strength Checker | `password-strength-checker` | check | **new** |
| HMAC Generator | `hmac-generator` | text | old |

### text (72)

| Tool | Id | Layout | Page |
|---|---|---|---|
| Case Converter | `case-converter` | text | old |
| Slug Generator | `slug-generator` | text | old |
| Word Counter | `word-counter` | check | old |
| Sort Lines | `sort-lines` | text | old |
| Remove Duplicate Lines | `remove-duplicate-lines` | text | old |
| Remove Empty Lines | `remove-empty-lines` | text | old |
| Reverse Lines | `reverse-lines` | text | old |
| Find and Replace | `find-replace` | text | old |
| Extract Emails | `extract-emails` | text | old |
| Extract URLs | `extract-urls` | text | old |
| Markdown Editor | `markdown-editor` | text | old |
| Markdown Preview | `markdown-preview` | text | old |
| Text Cleaner | `text-cleaner` | text | old |
| Text Analyzer | `text-analyzer` | check | old |
| Character Counter | `character-counter` | check | old |
| Reading Time | `reading-time-calculator` | check | old |
| Extract Hashtags | `extract-hashtags` | text | old |
| Extract Mentions | `extract-mentions` | text | old |
| camelCase | `camelcase-converter` | text | old |
| PascalCase | `pascalcase-converter` | text | old |
| snake_case | `snakecase-converter` | text | old |
| kebab-case | `kebabcase-converter` | text | old |
| CONSTANT_CASE | `constant-case-converter` | text | old |
| dot.case | `dotcase-converter` | text | old |
| path/case | `pathcase-converter` | text | old |
| lowercase | `lowercase-converter` | text | old |
| UPPERCASE | `uppercase-converter` | text | old |
| Title Case | `title-case-converter` | text | old |
| Sentence case | `sentence-case-converter` | text | old |
| Lorem Ipsum | `lorem-ipsum-generator` | generator | old |
| Line Numbers | `line-numbers` | text | old |
| Whitespace Visualizer | `whitespace-visualizer` | text | old |
| Markdown to HTML | `markdown-to-html` | text | old |
| HTML to Markdown | `html-to-markdown` | text | old |
| Markdown TOC Generator | `markdown-toc-generator` | text | old |
| Markdown Link Extractor | `markdown-link-extractor` | text | old |
| Markdown Formatter | `markdown-formatter` | text | old |
| Duplicate Word Finder | `duplicate-word-finder` | check | old |
| Repeated Phrase Finder | `repeated-phrase-finder` | check | old |
| Shuffle Lines | `shuffle-lines` | text | old |
| Trim Whitespace | `trim-whitespace` | text | old |
| Remove Extra Spaces | `remove-extra-spaces` | text | old |
| Strip HTML Tags | `strip-html-tags` | text | old |
| Smart Quotes to Straight | `smart-quotes-to-straight` | text | old |
| Extract Numbers | `extract-numbers` | text | old |
| Extract Phone Numbers | `extract-phone-numbers` | text | old |
| Sentence Counter | `sentence-counter` | check | old |
| Paragraph Counter | `paragraph-counter` | check | old |
| Line Counter | `line-counter` | check | old |
| Markdown Diff | `markdown-diff` | check | old |
| Fancy Text Generator | `fancy-text-generator` | text | old |
| Bold Text Generator | `bold-text-generator` | text | old |
| Italic Text Generator | `italic-text-generator` | text | old |
| Cursive Text Generator | `cursive-text-generator` | text | old |
| Strikethrough Text | `strikethrough-text` | text | old |
| Upside Down Text | `upside-down-text` | text | old |
| Small Caps Text | `small-caps-text` | text | old |
| Bubble Text | `bubble-text` | text | old |
| Fancy Text to Plain Text | `fancy-text-to-plain-text` | text | old |
| Read Aloud | `read-aloud` | editor | old |
| Remove Line Breaks | `remove-line-breaks` | text | old |
| Reverse Text | `reverse-text` | text | old |
| Text Repeater | `text-repeater` | text | old |
| Text Summarizer | `text-summarizer` | text | old |
| Readability Score | `readability-score` | check | old |
| Remove Accents | `remove-accents` | text | old |
| Document to Text | `document-to-text` | file | old |
| Document Summarizer | `document-summarizer` | file | old |
| Word Frequency Counter | `word-frequency-counter` | check | old |
| Palindrome Checker | `palindrome-checker` | check | old |
| Add Text to Start or End of Each Line | `add-prefix-suffix-to-lines` | text | old |
| Lines to Comma Separated List | `lines-to-comma-list` | text | old |

### utilities (83)

| Tool | Id | Layout | Page |
|---|---|---|---|
| Unit Converter | `unit-converter` | calculator | old |
| Scientific Calculator Pro | `scientific-calculator-pro` | calculator | old |
| Scientific Calculator | `scientific-calculator` | calculator | old |
| Length Converter | `length-converter` | calculator | old |
| Weight Converter | `weight-converter` | calculator | old |
| Temperature Converter | `temperature-converter` | calculator | old |
| Speed Converter | `speed-converter` | calculator | old |
| Area Converter | `area-converter` | calculator | old |
| Volume Converter | `volume-converter` | calculator | old |
| Bytes Converter | `bytes-converter` | calculator | old |
| Percentage Calculator | `percentage-calculator` | calculator | old |
| Percentage Change | `percentage-change-calculator` | calculator | old |
| Ratio Calculator | `ratio-calculator` | calculator | old |
| Compound Interest | `compound-interest-calculator` | calculator | old |
| CAGR Calculator | `cagr-calculator` | calculator | old |
| Loan Calculator | `loan-calculator` | calculator | old |
| EMI Calculator | `emi-calculator` | calculator | **new** |
| Discount Calculator | `discount-calculator` | calculator | old |
| Tip Calculator | `tip-calculator` | calculator | old |
| Resolution Calculator | `resolution-calculator` | calculator | old |
| Simple Interest | `simple-interest-calculator` | calculator | old |
| SIP Calculator | `sip-calculator` | calculator | old |
| Inflation Calculator | `inflation-calculator` | calculator | old |
| Savings Goal Calculator | `savings-goal-calculator` | calculator | old |
| Rule of 72 | `rule-of-72-calculator` | calculator | old |
| Unit Price Comparison | `unit-price-comparison` | calculator | old |
| VAT / GST / Sales Tax | `vat-gst-sales-tax-calculator` | calculator | old |
| Average Calculator | `average-calculator` | calculator | old |
| Weighted Average | `weighted-average-calculator` | calculator | old |
| Prime Number Checker | `prime-number-checker` | check | old |
| GCD & LCM Calculator | `gcd-lcm-calculator` | calculator | old |
| Factorial Calculator | `factorial-calculator` | calculator | old |
| Exponent & Root Calculator | `exponent-root-calculator` | calculator | old |
| Logarithm Calculator | `logarithm-calculator` | calculator | old |
| Modulo Calculator | `modulo-calculator` | calculator | old |
| Quadratic Equation Solver | `quadratic-equation-solver` | calculator | old |
| Fraction Calculator | `fraction-calculator` | calculator | old |
| Split Bill Calculator | `split-bill-calculator` | calculator | old |
| Proportion Calculator | `proportion-calculator` | calculator | old |
| Mortgage Calculator | `mortgage-calculator` | calculator | old |
| Roman Numeral Converter | `roman-numeral-converter` | calculator | old |
| Number to Words | `number-to-words-converter` | calculator | old |
| Amount in Words (Cheque Writer) | `amount-in-words-cheque-writer` | document | old |
| BMI Calculator | `bmi-calculator` | calculator | old |
| Calorie Calculator (TDEE) | `calorie-calculator-tdee` | calculator | old |
| Age Calculator | `age-calculator` | calculator | old |
| Fuel Cost Calculator | `fuel-cost-calculator` | calculator | old |
| Electricity Cost Calculator | `electricity-cost-calculator` | calculator | old |
| Running Pace Calculator | `running-pace-calculator` | calculator | old |
| Time Calculator | `time-calculator` | calculator | old |
| Date Difference | `date-difference` | calculator | old |
| Time Zone Converter | `time-zone-converter` | calculator | old |
| World Clock | `world-clock` | calculator | old |
| QR Code Generator | `qr-code-generator` | generator | old |
| Wi-Fi QR Code | `wifi-qr-code` | generator | old |
| Contact QR Code (vCard) | `contact-qr-code` | generator | old |
| Barcode Generator | `barcode-generator` | generator | old |
| EAN-13 Barcode | `ean-13-barcode` | generator | old |
| UPC-A Barcode | `upc-a-barcode` | generator | old |
| Week Number | `week-number` | calculator | old |
| ISO 8601 Formatter | `iso-8601-formatter` | calculator | old |
| Relative Time | `relative-time` | calculator | old |
| Countdown | `countdown` | calculator | old |
| Duration Calculator | `duration-calculator` | calculator | old |
| Working Days Calculator | `working-days-calculator` | calculator | old |
| Add / Subtract Days | `add-subtract-days` | calculator | old |
| Random Number Generator | `random-number-generator` | generator | old |
| Random Color Generator | `random-color-generator` | generator | old |
| Random Name Generator | `random-name-generator` | generator | old |
| Random Picker | `random-picker` | generator | old |
| Dice Roller & Coin Flip | `dice-roller-coin-flip` | generator | old |
| Flashcards and Quiz Maker | `flashcard-maker` | editor | old |
| Age in Days Calculator | `age-in-days` | calculator | old |
| Birthday Countdown | `birthday-countdown` | calculator | old |
| Leap Year Checker | `leap-year-checker` | check | old |
| Zodiac Sign Calculator | `zodiac-sign-calculator` | calculator | old |
| BMR Calculator | `bmr-calculator` | calculator | old |
| Ideal Weight Calculator | `ideal-weight-calculator` | calculator | old |
| Due Date Calculator | `due-date-calculator` | calculator | old |
| Download Time Calculator | `download-time-calculator` | calculator | old |
| ISBN Validator and Converter | `isbn-validator` | check | old |
| Indian Number Format (Lakh, Crore) | `indian-number-format` | calculator | old |
| Day of the Week Finder | `day-of-week-finder` | calculator | old |

### design (42)

| Tool | Id | Layout | Page |
|---|---|---|---|
| Color Converter | `color-converter` | calculator | old |
| Aspect Ratio Calculator | `aspect-ratio-calculator` | calculator | old |
| Browser Mockup | `browser-mockup` | visual | old |
| macOS Window Frame | `macos-window-frame` | visual | old |
| Windows Window Frame | `windows-window-frame` | visual | old |
| Phone Mockup | `phone-mockup` | visual | old |
| Laptop Mockup | `laptop-mockup` | visual | old |
| Letter / Emoji Favicon | `letter-emoji-favicon` | visual | old |
| Background Generator | `background-generator` | visual | old |
| Mesh Gradient Generator | `mesh-gradient-generator` | visual | old |
| Pattern Generator | `pattern-generator` | visual | old |
| Noise Texture Generator | `noise-texture-generator` | visual | old |
| Color Picker | `color-picker` | calculator | old |
| Palette Generator | `palette-generator` | visual | old |
| Gradient Generator | `css-gradient-generator` | visual | old |
| Shadow Generator | `box-shadow-generator` | visual | old |
| Border Radius | `border-radius-generator` | visual | old |
| Contrast Checker | `contrast-checker` | check | old |
| Type Scale | `type-scale-generator` | calculator | old |
| Font Pairing | `font-pairing` | generator | old |
| Font Preview | `font-preview` | visual | old |
| SVG Viewer | `svg-viewer` | visual | old |
| SVG Optimizer | `svg-optimizer` | text | old |
| SVG Inspector | `svg-inspector` | check | old |
| Spacing Calculator | `spacing-scale-generator` | calculator | old |
| Text Shadow Generator | `text-shadow-generator` | visual | old |
| Glassmorphism Generator | `glassmorphism-generator` | visual | old |
| Neumorphism Generator | `neumorphism-generator` | visual | old |
| Neo-Brutalism Generator | `neo-brutalism-generator` | visual | old |
| CSS Button Generator | `css-button-generator` | visual | old |
| CSS Blob Generator | `css-blob-generator` | visual | old |
| CSS Noise Generator | `css-noise-generator` | visual | old |
| CSS clamp() Generator | `css-clamp-generator` | calculator | old |
| Responsive Font Calculator | `responsive-font-calculator` | calculator | old |
| px / rem / em Converter | `px-rem-em-converter` | calculator | old |
| Viewport Unit Calculator | `viewport-unit-calculator` | calculator | old |
| 8px Grid Calculator | `pixel-grid-calculator` | calculator | old |
| Golden Ratio Calculator | `golden-ratio-calculator` | calculator | old |
| CSS Pattern Generator | `css-pattern-generator` | visual | old |
| DPI & Print Size | `dpi-print-size` | calculator | old |
| Tints and Shades Generator | `tints-and-shades` | calculator | old |
| Colour Harmony Finder | `colour-harmony` | visual | old |

### pdf (69)

| Tool | Id | Layout | Page |
|---|---|---|---|
| Merge PDF | `pdf-merge` | file | **new** |
| Split PDF | `pdf-split` | file | old |
| Extract PDF Pages | `pdf-extract-pages` | file | old |
| Rotate PDF Pages | `pdf-rotate` | visual | old |
| Reorder PDF Pages | `pdf-reorder-pages` | visual | old |
| PDF Metadata | `pdf-metadata` | check | old |
| PDF to Text | `pdf-to-text` | file | old |
| PDF to Images | `pdf-to-images` | file | old |
| PDF Editor | `pdf-editor` | visual | old |
| PDF Studio | `pdf-studio` | visual | old |
| Compress PDF | `pdf-compress` | file | old |
| Delete PDF Pages | `pdf-delete-pages` | file | old |
| Duplicate PDF Pages | `pdf-duplicate-pages` | file | old |
| Reverse PDF Pages | `pdf-reverse-pages` | file | old |
| PDF Page Organizer | `pdf-page-organizer` | visual | old |
| PDF Annotator | `pdf-annotator` | visual | old |
| Sign PDF | `pdf-sign` | visual | old |
| Remove PDF Metadata | `pdf-remove-metadata` | file | old |
| PDF Size Analyzer | `pdf-size-analyzer` | check | old |
| Add Watermark to PDF | `pdf-add-watermark` | visual | old |
| Add Page Numbers to PDF | `pdf-add-page-numbers` | visual | old |
| Extract PDF Images | `pdf-extract-images` | file | old |
| PDF Screenshot | `pdf-screenshot` | visual | old |
| Remove Pages by Range | `pdf-remove-page-range` | file | old |
| Compare PDFs | `pdf-compare` | check | old |
| Redact PDF (secure) | `pdf-redact` | visual | old |
| PDF Header & Footer | `pdf-header-footer` | visual | old |
| Add Date to PDF | `pdf-add-date` | visual | old |
| Bates Numbering for PDF | `pdf-bates-numbering` | file | old |
| Flatten PDF Form | `pdf-flatten-form` | file | old |
| PDF Structure Inspector | `pdf-structure-inspector` | check | old |
| PDF Page Counter | `pdf-page-counter` | check | old |
| PDF Page Size & Orientation | `pdf-page-size-orientation` | check | old |
| PDF Version Checker | `pdf-version-checker` | check | old |
| PDF Font Inspector | `pdf-font-inspector` | check | old |
| PDF Attachment Extractor | `pdf-attachment-extractor` | file | old |
| PDF Color Space Inspector | `pdf-color-space-inspector` | check | old |
| Text to PDF | `text-to-pdf` | text | old |
| Markdown to PDF | `markdown-to-pdf` | text | old |
| Word to PDF | `word-to-pdf` | file | old |
| PowerPoint to PDF | `powerpoint-to-pdf` | file | old |
| HTML to PDF | `html-to-pdf` | text | old |
| PDF Word Counter | `pdf-word-counter` | check | old |
| PDF to HTML | `pdf-to-html` | file | old |
| PDF to WebP | `pdf-to-webp` | file | old |
| PDF to JPG | `pdf-to-jpg` | file | old |
| PDF to PNG | `pdf-to-png` | file | old |
| Extract Odd or Even Pages | `pdf-odd-even-pages` | file | old |
| N-up PDF (Pages per Sheet) | `pdf-n-up` | visual | old |
| PDF Booklet Maker | `pdf-booklet-maker` | file | old |
| Crop PDF | `pdf-crop` | visual | old |
| Resize PDF Pages | `pdf-resize-pages` | file | old |
| Add Margins to PDF | `pdf-add-margins` | visual | old |
| Merge Front & Back Scans | `pdf-merge-front-back` | file | old |
| Unlock PDF | `pdf-unlock` | file | old |
| Protect PDF | `pdf-protect` | file | old |
| Repair PDF | `pdf-repair` | file | old |
| LaTeX Editor | `latex-editor` | editor | old |
| Scan to PDF | `scan-to-pdf` | editor | old |
| Split PDF by Size | `pdf-split-by-size` | file | old |
| Split PDF at a Word | `pdf-split-at-word` | file | old |
| Remove Blank Pages from PDF | `pdf-remove-blank-pages` | file | old |
| Compress PDF to Size | `pdf-compress-to-size` | file | old |
| Auto-Redact PII in PDF | `pdf-auto-redact-pii` | file | old |
| PDF Redaction Checker | `pdf-redaction-checker` | check | old |
| Invert PDF Colours | `pdf-invert-colours` | file | old |
| PDF to Grayscale | `pdf-to-grayscale` | file | old |
| PDF to Word | `pdf-to-word` | file | old |
| Office to PDF | `office-to-pdf` | file | old |

### files (14)

| Tool | Id | Layout | Page |
|---|---|---|---|
| File Checksum | `file-checksum` | check | old |
| File Inspector | `file-inspector` | check | old |
| Batch File Renamer | `batch-file-renamer` | file | old |
| ZIP Creator | `zip-creator` | file | old |
| ZIP Extractor | `zip-extractor` | file | old |
| Archive Browser | `archive-browser` | check | old |
| File Size Analyzer | `file-size-analyzer` | check | old |
| Duplicate File Finder | `duplicate-file-finder` | check | old |
| File Compare | `file-compare` | check | old |
| Folder Overview | `folder-overview` | check | old |
| Hex Viewer | `hex-viewer` | check | old |
| File Splitter | `file-splitter` | file | old |
| File Joiner | `file-joiner` | file | old |
| ZIP with Password | `zip-with-password` | file | old |

### images (99)

| Tool | Id | Layout | Page |
|---|---|---|---|
| Add Background | `image-background` | visual | old |
| Image Compressor | `image-compressor` | file | **new** |
| Image Resizer | `image-resizer` | visual | old |
| Image Converter | `image-converter` | file | old |
| Image Cropper | `image-cropper` | visual | old |
| Rotate and Flip Image | `image-rotate-flip` | visual | old |
| Color Palette Extractor | `color-palette-extractor` | check | old |
| Image Metadata | `image-metadata` | check | old |
| Photo Editor | `photo-editor` | visual | old |
| Screenshot Studio | `screenshot-studio` | visual | old |
| Remove Metadata | `remove-image-metadata` | file | old |
| Image Optimizer | `image-optimizer` | file | old |
| Batch Resize | `batch-image-resize` | file | old |
| Batch Converter | `batch-image-converter` | file | old |
| Batch Compressor | `batch-image-compressor` | file | old |
| Blur & Redact | `blur-redact-image` | visual | old |
| Pixelate | `pixelate-region` | visual | old |
| Image Splitter | `image-splitter` | visual | old |
| Image Combiner | `image-combiner` | visual | old |
| Contact Sheet | `contact-sheet` | visual | old |
| Color Extractor | `image-color-extractor` | check | old |
| Palette from Image | `palette-from-image` | check | old |
| Image Dimensions | `image-dimensions` | check | old |
| Image Compare | `image-compare` | check | old |
| Image Watermark | `image-watermark` | visual | old |
| Image Filters | `image-film-filters` | visual | old |
| Image Effects | `image-effects` | visual | old |
| Grayscale Image | `grayscale-image` | visual | old |
| Sepia Filter | `sepia-filter` | visual | old |
| Invert Colors | `invert-colors` | visual | old |
| Duotone Effect | `duotone-effect` | visual | old |
| Posterize Image | `posterize-image` | visual | old |
| Black & White Threshold | `image-threshold-bw` | visual | old |
| Emboss Effect | `emboss-effect` | visual | old |
| Edge Detection | `edge-detection` | visual | old |
| Photo to Pencil Sketch | `photo-to-pencil-sketch` | visual | old |
| Halftone Generator | `halftone-generator` | visual | old |
| Pixelate Image | `pixelate-image` | visual | old |
| Colorize Image | `colorize-image` | visual | old |
| Vignette | `image-vignette` | visual | old |
| Film Grain | `film-grain` | visual | old |
| Blur Image | `blur-image` | visual | old |
| Sharpen Image | `sharpen-image` | visual | old |
| Gamma Correction | `gamma-correction` | visual | old |
| Hue Shift | `hue-shift` | visual | old |
| Solarize | `solarize-image` | visual | old |
| Color Blindness Check (Image) | `color-blindness-check-image` | visual | old |
| Color Blindness Simulator | `color-blindness-simulator` | visual | old |
| Rotate, Flip & Crop (Batch) | `rotate-flip-crop-batch` | file | old |
| Image Flipper | `image-flipper` | visual | old |
| Batch Rotate | `batch-rotate` | file | old |
| Batch Crop to Ratio | `batch-crop-to-ratio` | file | old |
| Add Border & Frame | `add-border-frame` | visual | old |
| Rounded Corners | `rounded-corners` | visual | old |
| Circle Crop | `circle-crop` | visual | old |
| Stitch Screenshots (Vertical) | `stitch-screenshots-vertical` | visual | old |
| Stitch Images (Side by Side) | `stitch-images-side-by-side` | visual | old |
| JPG to PNG | `jpg-to-png` | file | old |
| PNG to JPG | `png-to-jpg` | file | old |
| JPG to WebP | `jpg-to-webp` | file | old |
| PNG to WebP | `png-to-webp` | file | old |
| WebP to JPG | `webp-to-jpg` | file | old |
| WebP to PNG | `webp-to-png` | file | old |
| AVIF to JPG | `avif-to-jpg` | file | old |
| AVIF to PNG | `avif-to-png` | file | old |
| BMP to PNG | `bmp-to-png` | file | old |
| GIF to PNG | `gif-to-png` | file | old |
| GIF Maker | `gif-maker` | file | old |
| Favicon Generator | `favicon-generator` | file | old |
| Image to ICO | `image-to-ico` | file | old |
| App Icon Generator | `app-icon-generator` | file | old |
| Remove Solid Background | `remove-solid-background` | visual | old |
| Remove White Background | `remove-white-background` | visual | old |
| Signature Extractor | `signature-extractor` | visual | old |
| Green Screen Remover | `green-screen-remover` | visual | old |
| Meme Generator | `meme-generator` | visual | old |
| Add Caption to Image | `add-caption-to-image` | visual | old |
| Add Text to Image | `add-text-to-image` | visual | old |
| Image to ASCII Art | `image-to-ascii-art` | file | old |
| Sprite Sheet Generator | `sprite-sheet-generator` | visual | old |
| Placeholder Image Generator | `placeholder-image-generator` | generator | old |
| Image to Base64 | `image-to-base64` | file | old |
| Batch Image Processor | `batch-image-processor` | file | old |
| Images to PDF | `images-to-pdf` | file | old |
| SVG to PNG | `svg-to-png` | file | old |
| GIF Frame Extractor | `gif-frame-extractor` | file | old |
| Image to Text (OCR) | `image-to-text` | editor | old |
| Background Remover | `background-remover` | editor | **new** |
| Annotate Image | `image-annotator` | editor | old |
| Share Safely | `share-safely` | editor | old |
| Compress Image to Exact KB | `compress-image-to-kb` | file | old |
| Passport Photo Resizer | `passport-photo-maker` | visual | old |
| Find Duplicate Images | `find-duplicate-images` | check | old |
| Crop to Square | `crop-to-square` | visual | old |
| Crop to Story | `crop-to-story` | visual | old |
| Crop to 4:5 Portrait | `crop-to-portrait` | visual | old |
| Crop to 16:9 Widescreen | `crop-to-widescreen` | visual | old |
| Photo Collage Maker | `photo-collage-maker` | visual | old |
| Pad Image to Square | `pad-to-square` | visual | old |

### business (37)

| Tool | Id | Layout | Page |
|---|---|---|---|
| Receipt Generator | `receipt-generator` | document | old |
| Quote / Estimate Generator | `quote-generator` | document | old |
| Simple Bill Generator | `simple-bill-generator` | document | old |
| Expense Report | `expense-report-generator` | document | old |
| Packing Slip | `packing-slip-generator` | document | old |
| Timesheet to Invoice | `timesheet-to-invoice` | document | old |
| Purchase Order Generator | `purchase-order-generator` | document | old |
| Proforma Invoice | `proforma-invoice-generator` | document | old |
| Credit Note | `credit-note-generator` | document | old |
| Profit Margin Calculator | `profit-margin-calculator` | calculator | old |
| Markup Calculator | `markup-calculator` | calculator | old |
| Break-even Calculator | `break-even-calculator` | calculator | old |
| Revenue Calculator | `revenue-calculator` | calculator | old |
| Commission Calculator | `commission-calculator` | calculator | old |
| Hourly to Annual Salary | `hourly-annual-salary` | calculator | old |
| ROI Calculator | `roi-calculator` | calculator | old |
| ROAS Calculator | `roas-calculator` | calculator | old |
| Conversion Rate Calculator | `conversion-rate-calculator` | calculator | old |
| CTR Calculator | `ctr-calculator` | calculator | old |
| CPM Calculator | `cpm-calculator` | calculator | old |
| CPC Calculator | `cpc-calculator` | calculator | old |
| Freelance Rate Calculator | `freelance-rate-calculator` | calculator | old |
| Resume Builder | `resume-builder` | editor | old |
| Invoice Generator | `invoice-generator` | editor | old |
| PAN Card Validator | `pan-validator` | check | old |
| GSTIN Validator | `gstin-validator` | check | old |
| GST Calculator (India) | `gst-calculator` | calculator | old |
| HRA Exemption Calculator | `hra-calculator` | calculator | old |
| Late Payment Interest Calculator | `late-payment-interest-calculator` | calculator | old |
| Offer Letter Generator | `offer-letter-generator` | document | old |
| Experience Letter Generator | `experience-letter-generator` | document | old |
| Business Card Maker | `business-card-maker` | visual | old |
| Rent Receipt Generator | `rent-receipt-generator` | document | old |
| POS Bill Generator | `pos-bill-generator` | document | **new** |
| Salary Slip Generator | `salary-slip-generator` | document | old |
| Aadhaar Number Validator | `aadhaar-validator` | check | old |
| IBAN Validator | `iban-validator` | check | old |

### social (19)

| Tool | Id | Layout | Page |
|---|---|---|---|
| Social Image Maker | `social-image-maker` | visual | old |
| Social Image Resizer | `social-image-resizer` | visual | old |
| Instagram Post (1080x1080) | `instagram-post-maker` | visual | old |
| Instagram Story (1080x1920) | `instagram-story-maker` | visual | old |
| X / Twitter Post Image (1600x900) | `x-post-image-maker` | visual | old |
| X / Twitter Header (1500x500) | `x-header-maker` | visual | old |
| LinkedIn Post (1200x627) | `linkedin-post-image-maker` | visual | old |
| LinkedIn Banner (1584x396) | `linkedin-banner-maker` | visual | old |
| YouTube Thumbnail (1280x720) | `youtube-thumbnail-maker` | visual | old |
| YouTube Banner (2560x1440) | `youtube-banner-maker` | visual | old |
| Open Graph Image (1200x630) | `open-graph-image-maker` | visual | old |
| Profile Picture Maker | `profile-picture-maker` | visual | old |
| Social Character Counter | `social-character-counter` | check | old |
| Caption Formatter | `caption-formatter` | text | old |
| Line Break Formatter | `line-break-formatter` | text | old |
| Hashtag Formatter | `hashtag-formatter` | text | old |
| Thread Splitter | `thread-splitter` | text | old |
| Link-in-Bio Page Generator | `link-in-bio-page-generator` | document | old |
| Carousel Splitter | `carousel-splitter` | visual | old |

### media (45)

| Tool | Id | Layout | Page |
|---|---|---|---|
| Audio Inspector | `audio-inspector` | check | old |
| Waveform Viewer | `audio-waveform-viewer` | visual | old |
| Audio Trimmer | `audio-trimmer` | visual | old |
| Audio Spectrogram | `audio-spectrogram` | visual | old |
| Extract Audio from Video | `extract-audio-from-video` | file | old |
| Change Audio Volume | `change-audio-volume` | file | old |
| Audio Fade In / Out | `audio-fade-in-out` | file | old |
| Change Audio Speed | `change-audio-speed` | file | old |
| Change Tempo (Keep Pitch) | `change-audio-tempo` | file | old |
| Pitch Shifter | `audio-pitch-shifter` | file | old |
| Audio Cleaner | `audio-cleaner` | file | old |
| Audio Compressor | `audio-compressor` | file | old |
| Reverse Audio | `reverse-audio` | file | old |
| Normalize Audio | `normalize-audio` | file | old |
| Remove Silence | `remove-silence-audio` | file | old |
| Stereo ↔ Mono | `stereo-mono-converter` | file | old |
| Audio to WAV Converter | `audio-to-wav` | file | old |
| Audio Joiner | `audio-joiner` | file | old |
| Tone Generator | `audio-tone-generator` | generator | old |
| White / Pink / Brown Noise | `white-pink-brown-noise` | generator | old |
| Frequency Sweep | `audio-frequency-sweep` | generator | old |
| Binaural Beats | `binaural-beats-generator` | generator | old |
| DTMF Tone Generator | `dtmf-tone-generator` | generator | old |
| Metronome | `metronome-click-track` | generator | old |
| Video Metadata | `video-metadata` | check | old |
| Video Frame Extractor | `video-frame-extractor` | file | old |
| Video Thumbnails | `video-thumbnails` | file | old |
| Video to GIF | `video-to-gif` | file | old |
| Trim Video | `trim-video` | visual | old |
| Crop Video | `crop-video` | visual | old |
| Compress Video | `compress-video` | file | old |
| Resize Video | `resize-video` | visual | old |
| Remove Audio from Video | `remove-audio-from-video` | file | old |
| Images to GIF | `image-sequence-to-gif` | file | old |
| Rotate / Flip Video | `rotate-flip-video` | visual | old |
| Change Video Speed | `change-video-speed` | file | old |
| Video Converter (WebM / MP4) | `video-converter` | file | old |
| Fit Video Under a Size | `video-to-size` | file | old |
| Clean Up Video Sound | `video-sound-cleaner` | file | old |
| Merge Videos | `video-joiner` | file | old |
| Screen Recorder | `screen-recorder` | editor | old |
| Burn In Subtitles | `burn-subtitles` | editor | old |
| Voice Recorder | `audio-recorder` | editor | old |
| Subtitle Converter | `subtitle-converter` | text | old |
| Resync Subtitles | `subtitle-resync` | text | old |
