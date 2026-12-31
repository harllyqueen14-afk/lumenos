# LUMINOUS OS — Android 15 (API 35) AOSP Integration & Build Guide

This directory structures **LUMINOUS OS** for integration into an official **Android 15 (`android-15.0.0_r*`) AOSP** source tree while preserving all existing web (`/src`) and Android Kotlin (`/android`) features, animations, Lock Screen, Control Center, Notification Center, Setup Wizard, and Settings.

---

## 1. Directory Layout

- `aosp/device/luminous/luminous_generic/` — Dedicated device-agnostic Treble/GKI/Emulator board & product targets (`AndroidProducts.mk`, `BoardConfig.mk`, `device.mk`, `luminous_arm64.mk`, `luminous_gsi_arm64.mk`, `luminous_x86_64.mk`, and `sepolicy/private/`).
- `aosp/vendor/luminous/config/` — Product makefiles (`luminous_os.mk`, `luminous_packages.mk`, `luminous_props.mk`).
- `aosp/vendor/luminous/apps/` — Soong system app definitions (`LuminousSystemShell`, `LuminousSettingsProvider`, `LuminousCompanionBridge`).
- `aosp/vendor/luminous/overlays/` — Static RRO overlays for `android`, `com.android.systemui`, and `com.android.settings`.
- `aosp/vendor/luminous/permissions/` — `privapp-permissions-luminous.xml` & `luminous-sysconfig.xml`.
- `aosp/vendor/luminous/bootanimation/` — Pure-black LUMINOUS optical prism `bootanimation.zip` + generator script.
- `aosp/vendor/luminous/patches/` — Soong-valid `LuminousSystemUISupport` library (`systemui_src/Android.bp` + Kotlin controllers) and SystemUI wiring guide.
- `aosp/vendor/luminous/scripts/` — Integration, SystemUI inspection, build, and testing scripts.

---

## 2. Host Dependencies (Linux x86_64 Build Workstation)

- At least **16–32 GB RAM** and **300+ GB free NVMe disk space**
- `git`, `repo`, `python3`, `zip`, `unzip`, `curl`, `adb`, `fastboot`
- **Android Studio / Android SDK Platform 35 + Gradle** (required to compile `/android` into `LuminousOS.apk`)

---

## 3. Gradle-to-AOSP APK & System Image Build Steps

### Step A — Sync Android 15 AOSP
```bash
mkdir -p ~/aosp15 && cd ~/aosp15
repo init -u https://android.googlesource.com/platform/manifest -b android-15.0.0_r5
repo sync -c -j$(nproc) --no-tags --no-clone-bundle
```

### Step B — Build `LuminousOS.apk` & Integrate `/aosp`
`android/gradlew` and `ANDROID_HOME` are not installed in this web sandbox, so `prebuilt/LuminousOS.apk` must be built locally from `/android` (using Android Studio or system `gradle :app:assembleAospSystemRelease`):
```bash
# Option 1: Build with installed Gradle / gradlew and link into ~/aosp15
./aosp/vendor/luminous/scripts/integrate_aosp.sh ~/aosp15 --build-apk

# Option 2: Build APK in Android Studio (:app -> aospSystem -> release) and import it
./aosp/vendor/luminous/scripts/integrate_aosp.sh ~/aosp15 --apk /path/to/app-aospSystem-release-unsigned.apk
```

### Step C — Inspect & Wire SystemUI (`frameworks/base` Required)
```bash
./aosp/vendor/luminous/scripts/apply_patches.sh ~/aosp15 --check
```
Follow `aosp/vendor/luminous/patches/README.md` to add `"//vendor/luminous/patches/systemui_src:LuminousSystemUISupport"` to `frameworks/base/packages/SystemUI/Android.bp` and wire `LuminousMotionTokens`, `LuminousControlCenterController`, and `LuminousIslandStatusBarController` into your synced `android-15.0.0_r*` SystemUI classes.

### Step D — Select Product & Compile `system.img`
- **Project Treble GSI (`arm64`)**:
  ```bash
  ./aosp/vendor/luminous/scripts/build_luminous.sh ~/aosp15 luminous_gsi_arm64-ap3a-userdebug systemimage
  ```
- **Emulator / Cuttlefish (`x86_64`)**:
  ```bash
  ./aosp/vendor/luminous/scripts/build_luminous.sh ~/aosp15 luminous_x86_64-ap3a-userdebug
  ```
*(Note: Newer Android 15 QPR1/QPR2 tags use `-ap4a-userdebug` or `-bp1a-userdebug` instead of `-ap3a-userdebug`.)*

---

## 4. Testing & Known Limitations

- **Testing**: Use `./aosp/vendor/luminous/scripts/test_emulator_and_gsi.sh emulator`, `flash-gsi`, or `verify-adb`.
- **What is NOT yet built/wired**:
  1. Neither `LuminousOS.apk` nor `system.img` has been compiled in this container (no Android SDK / AOSP tree).
  2. Global SystemUI hooks (top-edge split Control Center, global Dynamic Island window, secure PIN/biometric Keyguard) are prepared as `LuminousSystemUISupport` and **pending wiring into a synced `frameworks/base` checkout**.
  3. Device-specific hardware blobs (kernel, RIL/modem, camera, fingerprint HALs) must come from `device/<oem>/<codename>/`.
  4. Google Mobile Services (Play Services / Play Store) require OEM CTS/GTS certification and licensing.
