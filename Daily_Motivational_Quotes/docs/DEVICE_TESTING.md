# Device and accessibility testing

Automated checks validate JavaScript syntax and the importer's data-integrity regressions.
They do not emulate iOS widget scheduling, Scriptable rendering, VoiceOver, or iCloud Drive.
Complete this checklist on physical devices before treating a release as device-verified.

## Functional coverage

- [ ] Install both scripts in Scriptable using the setup guide.
- [ ] Import from clipboard and Notes share sheet.
- [ ] Try empty input, divider-only text, numbered lists, bullets, curly quotes, Unicode, emoji, and multiline text.
- [ ] Verify Replace, Append, duplicate removal, cancellation, and recovery after a simulated write failure.
- [ ] Verify the .bak file contains the previous quote collection after a successful replacement.
- [ ] Test random, daily, and sequential modes across passive widget refreshes and explicit widget taps.
- [ ] Test malformed state JSON and out-of-range state values.
- [ ] Test local storage, iCloud fallback, and offline operation.

## Accessibility and layout

- [ ] Enable VoiceOver and confirm widget text and attribution are announced in a useful order.
- [ ] Check text readability with larger system text and display zoom.
- [ ] Check contrast in both light and dark appearance.
- [ ] Check long quotes, quotes with attribution, and Unicode/emoji on small, medium, and large widgets.
- [ ] Check Lock Screen inline, circular, and rectangular accessory families for clipping or truncation.
- [ ] Confirm the widget remains understandable when attribution is omitted in compact accessory layouts.

## Platform compatibility

- [ ] Test on the oldest supported iOS version and the current iOS version.
- [ ] Confirm widget tap behavior and sequential mode on-device.
- [ ] Confirm Shortcuts automation behavior; iOS may defer or coalesce widget refreshes.
- [ ] Confirm iCloud fallback when the file is not downloaded locally.

Record device model, iOS version, Scriptable version, widget family, and observed result for each release test.
