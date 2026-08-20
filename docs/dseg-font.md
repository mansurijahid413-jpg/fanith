# DSEG Score Font

## Decision

The app bundles DSEG7 Classic Regular v0.46 for numeric live-match scores and countdowns. Poppins remains the default family for all general UI copy.

## Why

DSEG7 is a seven-segment display face. It improves the visual distinction of numeric, time-sensitive sport data, but is not suitable for team names, status messages, or other prose.

## Implementation

```text
GameRoomCard score/countdown
  |
  v
fontFamily.dseg7ClassicRegular
  |
  +-- Android: android/app/src/main/assets/fonts/DSEG7Classic-Regular.ttf
  |
  +-- iOS: ios/fonts/DSEG7Classic-Regular.ttf
            + Xcode Resources build phase
            + Info.plist UIAppFonts
```

The React Native font name is `DSEG7Classic-Regular`. This is the font's internal PostScript name and must remain aligned with the value in `src/utils/fontIcon.utils.ts`.

## Scope and edge cases

- Use DSEG only for score values and countdowns that contain digits, `/`, and `:`.
- Do not use it for team abbreviations, localization, body copy, or arbitrary API messages.
- If a future display needs rich alphanumeric content, register DSEG14 separately instead of expanding this DSEG7 usage.

## License

DSEG7 Classic Regular is distributed under SIL Open Font License 1.1. The unmodified upstream license is retained at `docs/licenses/DSEG-LICENSE.txt`.

## Native verification

Android physical-device flow:

```text
adb devices
adb reverse tcp:8081 tcp:8081
npx react-native run-android
```

iOS build flow:

```text
xcodebuild -workspace ios/sportrsApp.xcworkspace -scheme sportrsApp -sdk iphonesimulator build
```

After a native asset change, reinstall the app; JavaScript hot reload alone cannot load a newly bundled font.
