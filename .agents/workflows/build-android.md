---
description: Build Android APK for Tauri
---

# Building the Android APK

To build an Android APK for **Incent**, satisfy the following prerequisites and then follow the steps below.

## 1. Prerequisites (Manual Setup)

Before running the commands, ensure your environment is set up:

- **Android Studio**: Install [Android Studio](https://developer.android.com/studio).
- **Android SDK & NDK**: In Android Studio, go to `Settings > Languages & Frameworks > Android SDK`. Ensure you have the latest SDK and NDK (Side by side) installed via `SDK Tools`.
- **OpenJDK 17**: Ensure you have Java 17 installed (`java -version`).
- **Environment Variables**: Add the following to your shell profile (`~/.zshrc` or `~/.bash_profile`):

```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
export NDK_HOME=$ANDROID_HOME/ndk/(your-version)
```

## 2. Initialize Android (One-time)

If you haven't initialized the Android project yet, run:

```bash
npm run tauri android init
```

*Note: When prompted for the Package ID, the default configured is `com.incent.app`.*

## 3. Build the APK

To generate a debug APK (for testing):

```bash
npm run tauri android build --debug
```

To generate a release APK:

```bash
npm run tauri android build
```

The generated APK will be located in:
`src-tauri/gen/android/app/build/outputs/apk/`

## 4. Run on Device

To build and run directly on your connected Android device or emulator:

```bash
npm run tauri android dev
```
