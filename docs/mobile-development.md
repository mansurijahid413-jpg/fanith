# Mobile development workflow

## Physical Android device setup

Use a real Android device and wireless ADB on the same network as the development machine.

```sh
adb pair <device-ip>:<pair-port>
adb connect <device-ip>:<debug-port>
adb devices
```

The connected device must appear with status `device`. Pairing is normally one-time; temporary disconnects need only `adb connect` again.

## Metro and port forwarding

Reuse an existing Metro server when port `8081` is already listening. Otherwise start it from the repository root:

```sh
npm start
```

After every ADB reconnect, restore and verify forwarding:

```sh
adb reverse tcp:8081 tcp:8081
adb reverse --list
```

## ABI-only build and installation

Read the connected device ABI before building:

```sh
adb shell getprop ro.product.cpu.abi
```

For an `arm64-v8a` device, build only that architecture:

```sh
cd android
./gradlew app:assembleDebug -PreactNativeArchitectures=arm64-v8a
```

The APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`. Install without clearing app data, then launch Fanith:

```sh
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n com.fanithapp/.MainActivity
```

Do not create a universal APK unless release distribution specifically requires it.

## Recovery order

Do not rebuild first when the app loses Metro or device connectivity.

```text
Check `adb devices`
  -> reconnect with `adb connect`
  -> restore `adb reverse tcp:8081 tcp:8081`
  -> confirm or restart Metro
  -> relaunch `com.fanithapp/.MainActivity`
  -> rebuild only if recovery still fails
```

## Result-poster verification

On both Android and iOS, verify preview readiness, image fallbacks, cancellation, image sharing, and text-only fallback. On Android, use the physical-device workflow above. Confirm the shared JPEG is 1080 x 1920 and remains legible in Story/Status previews.
