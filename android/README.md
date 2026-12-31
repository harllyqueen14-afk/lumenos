# LUMINOUS OS — Android Kotlin & Compose System Shell

## Environment Audit
- **Node.js**: Powers the live interactive web preview in `/src`.
- **Android SDK / `ANDROID_HOME` / JDK / AOSP**: Not installed in this container.

## AOSP 15 Primary OS Integration
Full Android 15 AOSP integration files (`AndroidProducts.mk`, `BoardConfig.mk`, `device.mk`, `luminous_os.mk`, Soong `Android.bp` modules, RRO overlays, `privapp-permissions-luminous.xml`, `bootanimation.zip`, `LuminousSystemUISupport`, and build scripts) live in **`/aosp/`**. See `/aosp/README.md` for complete build and flashing steps.

## Local Gradle Build Commands
*(Note: `gradlew` is not bundled in this container; open `/android` in Android Studio or use a locally installed Gradle 8.x + Android SDK 35.)*

- **AOSP Privileged System Shell APK** (packaged into `/aosp/vendor/luminous/apps/LuminousSystemShell/prebuilt/LuminousOS.apk`):
  ```bash
  cd android
  gradle :app:assembleAospSystemRelease
  ```
- **Standard / Device Owner APK** (for testing on a clean stock Android phone via `adb shell dpm set-device-owner com.liquidos.app/.system.LuminousDeviceAdminReceiver`):
  ```bash
  cd android
  gradle :app:assembleStandardDebug
  ```

## Module Architecture
- `:core` — `PrivilegedOsBridge` (`AOSP_PRIVILEGED_SYSTEM` / `DEVICE_OWNER_KIOSK` / `STANDARD_USER_SHELL`), `CapabilityTier`, `PlatformCapabilities`, and `LumenPreferences`.
- `:theme` — Light Aurora, Dark Obsidian, and Botanical dynamic wallpaper palettes.
- `:designsystem` — Liquid Glass surfaces, panels, buttons, toggles, sliders, and typography tokens.
- `:feature:launcher` — `CATEGORY_HOME` primary shell, `PackageManager` discovery, 4-column grid, floating dock, search, and App Library.
- `:feature:notifications` — `NotificationListenerService`, active notification stream, dismiss/clear-all.
- `:feature:controlcenter` — `SystemControlsBridge` (`AudioManager`, `CameraManager` torch, `WRITE_SETTINGS` brightness/rotation, `Settings.Panel`).
- `:feature:dynamicisland` — Spring-animated `DynamicIslandCapsule` (`Idle`, `Media`, `Timer`, `Alert`).
- `:feature:settings` — Grouped iOS-style Settings displaying profile, OS execution privilege mode, and system actions.
- `:feature:lockscreen` — `BootWelcomeScreen` (pure black LUMINOUS prism boot → 7-language Liquid Glass Hello) + `AmbientLockScreen`.
- `:feature:widgets` — Smart Stack widget + `AppWidgetHostBridge`.
- `:systemintegration` — Unified `LiquidMotion` spring presets (`Crisp`, `Fluid`, `Gentle`), `UsageStatsRecentsBridge`, `SystemGestureEngine`, and `LumenSystemHealth`.
- `:app` — `MainActivity`, `SetupWizardActivity` (`CATEGORY_SETUP_WIZARD` + OOBE provisioning), `LuminousFirstTimeSetupScreen` (8 steps with Skip & local Guest profile), `LuminousBootReceiver`, `LuminousDeviceAdminReceiver`.
