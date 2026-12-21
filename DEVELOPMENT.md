# Development Setup (Arch Linux, CLI-Only)

Android Studio is **not** required for day-to-day development. Less is designed to be developed with Neovim, Zsh, Node, JDK 17, and Android SDK command-line tools on Arch Linux, testing on a physical Android phone via ADB.

## 1. System Packages (requires sudo)

```bash
sudo pacman -S --needed jdk17-openjdk android-tools android-udev
```

- `jdk17-openjdk`: Required by Expo SDK 58 / React Native 0.88 / Android Gradle Plugin toolchains.
- `android-tools`: Provides `adb` and `fastboot`.
- `android-udev`: Lets your non-root user access Android phones over USB.

Reload udev rules after installing `android-udev`:

```bash
sudo udevadm control --reload-rules && sudo udevadm trigger
```

## 2. Environment Variables (`~/.zshrc`)

```zsh
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk
export ANDROID_HOME="$HOME/Android/Sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH"
```

## 3. Android SDK Components

After downloading Google's Android command-line tools into `~/Android/Sdk/cmdline-tools/latest`:

```bash
yes | sdkmanager --licenses
sdkmanager \
  "platform-tools" \
  "platforms;android-36" \
  "platforms;android-37" \
  "build-tools;36.0.0" \
  "ndk;27.2.12479018"
```

*(Install only the build-tools / platform versions required by the Gradle build if versions change.)*

## 4. Physical Android Device

1. Enable **Developer Options** on the phone.
2. Enable **USB Debugging**.
3. Connect via USB, accept the RSA prompt on the phone, and verify:

```bash
adb devices -l
```

## 5. Daily Workflow

```bash
# Install JS deps
npm install

# Type-check
npx tsc --noEmit

# Build & install dev build on connected phone (re-run after native/plugin changes)
npx expo run:android

# Start Metro bundler for JS-only iterations
npx expo start --dev-client
```

## Troubleshooting

- **Gradle uses JDK 21 instead of 17:** Check `echo $JAVA_HOME` and `java -version`. Ensure `/usr/lib/jvm/java-17-openjdk` is first on `PATH` in your shell.
- **Phone shows `unauthorized` in `adb devices`:** Revoke USB debugging authorizations on the phone, unplug, reconnect, and accept the prompt.
- **Phone not listed:** Verify `android-udev` is installed and you are using a data-capable USB cable.
