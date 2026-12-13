# Quote Formatting

## Rules
- One quote per line; a quote must never span two lines
- No headers, dividers (===, ---), numbering, or bullets
- No blank lines; no quotation marks wrapping the quote
- Author on the same line after an em dash: `Quote text — Author`

The importer auto-cleans numbering, bullets, dividers, wrapping quotes, and
duplicates — but one-quote-per-line is on you (or the AI prompt below).

## AI Conversion Prompt
Paste this into any AI assistant, then paste your messy quotes:

    Reformat my quotes into plain text, one quote per line.
    Rules:
    1. Exactly one quote per line; never let a quote span two lines.
    2. Join multi-line quotes into a single line with single spaces.
    3. Delete headers, category names, and divider lines (===, ---, ###).
    4. Delete numbering (1., 2)) and bullets.
    5. Delete blank lines.
    6. Remove quotation marks wrapping each quote; keep internal apostrophes.
    7. Keep the author on the same line after an em dash: Quote — Author.
    8. Trim leading/trailing spaces.
    9. Do not reword, shorten, or add quotes. Preserve my text exactly.
    10. Output only the result in one code block, no commentary.

    My quotes:
    [PASTE HERE]

Copy only the cleaned lines — not any code-block fences.
