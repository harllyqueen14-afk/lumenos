# LUMINOUS OS — Android 15 SystemUI Integration Status

## Architectural Honesty & Current Boundary
This repository does **not** include the external ~150 GB AOSP 15 `frameworks/base` source tree.
Per AOSP Soong rules, synthetic patches with guessed line offsets or `../` path traversal have been removed.

### What Is Implemented Here
1. **Soong SystemUI Support Module (`LuminousSystemUISupport`)** — `systemui_src/Android.bp`:
   - Exposes `LuminousMotionTokens`, `LuminousControlCenterController`, and `LuminousIslandStatusBarController` compiled against `sdk_version: "system_current"`.
   - Grants clean Soong cross-namespace visibility to `//frameworks/base/packages/SystemUI:__subpackages__`.
2. **Static RRO Configuration (`LuminousSystemUIOverlay`)**:
   - Configures `config_showOperatorNameInStatusBar`, `quick_settings_num_columns`, and `quick_settings_max_rows`.
3. **In-Shell Privileged Features (`LuminousSystemShell`)**:
   - Home launcher, Setup Wizard (`SetupWizardActivity`), in-shell Control Center (`SystemControlsBridge`), Notification Center (`LiquidNotificationListenerService`), and Ambient Lock Screen companion work independently inside the privileged shell app.

### What Is NOT Yet Wired (Pending `frameworks/base` Checkout)
Global OS-wide SystemUI replacement—specifically:
- Top-right/top-left global StatusBar split drag into Control Center vs. Notification Shade
- Rendering the Control Center Liquid Glass sheet & `RenderEffect` blur globally inside `com.android.systemui`
- Global StatusBar `DisplayCutout`-anchored Dynamic Island overlay across third-party apps
- Secure PIN/Pattern/Biometric Keyguard clock & complication replacement

requires syncing `frameworks/base` on your build workstation, inspecting the exact `android-15.0.0_r*` SystemUI classes (`ShadeSurface` / `ShadeViewController` / `QuickSettingsControllerImpl` / `CentralSurfacesImpl` / `KeyguardClockSwitchController`), adding `"//vendor/luminous/patches/systemui_src:LuminousSystemUISupport"` to `frameworks/base/packages/SystemUI/Android.bp`, and calling the controllers from those SystemUI entry points.
