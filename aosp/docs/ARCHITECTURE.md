# LUMINOUS OS — Android 15 AOSP Architecture Specification

## 1. Component Implementation vs. Pending SystemUI Hooks

| Component | Current Status | AOSP Target | Details |
|---|---|---|---|
| **Home Shell** (`LiquidHomeScreen`) | Implemented in `/android`; Soong import defined | `LuminousSystemShell` (`/system/priv-app`) | Overrides `Launcher3`, `Launcher3QuickStep`, `Launcher3Go`; requires local Gradle APK build |
| **Setup Wizard** (`SetupWizardActivity`, `LuminousFirstTimeSetupScreen`) | Implemented in `/android`; Soong import defined | `LuminousSystemShell` (`CATEGORY_SETUP_WIZARD`) | Overrides AOSP `Provision`; writes `DEVICE_PROVISIONED=1` and disables setup activity |
| **Boot Animation** (pure black optical prism) | Implemented & generated (`ZIP_STORED`) | `/product/media/bootanimation.zip` | Rendered by native AOSP `bootanimation` daemon via `luminous_bootanimation` |
| **Default Notification Listener** | Configured in `LuminousFrameworkOverlay` | `framework-res` (`config_defaultListenerAccessPackages`) | Consumed by `ManagedServices.java` for `com.liquidos.os` |
| **System Settings Integration** | Implemented (`LuminousSettingsProvider`) | `/system/priv-app` + `LuminousSettingsOverlay` | Exposes LUMINOUS OS inside AOSP Settings via `IA_SETTINGS` |
| **In-Shell Control Center, Notifications, Ambient Lock, Dynamic Island** | Implemented inside `LuminousSystemShell` | `com.liquidos.os` | Works inside the privileged shell via `NotificationListenerService` and `SystemControlsBridge` |
| **Global SystemUI Control Center, StatusBar Dynamic Island, & Secure Keyguard** | **Support library ready (`LuminousSystemUISupport`); global wiring pending `frameworks/base`** | `frameworks/base/packages/SystemUI` | Requires syncing `frameworks/base` and wiring `LuminousControlCenterController`, `LuminousIslandStatusBarController`, and `LuminousMotionTokens` |
| **Hardware Drivers, Kernel, Vendor HALs** | Separated out of generic layer | `device/<oem>/<codename>/` | `device/luminous/luminous_generic/` remains strictly hardware-agnostic |

---

## 2. Device & SELinux Separation

- **`aosp/vendor/luminous/`**: Hardware-agnostic OS layer (`LuminousSystemShell`, `LuminousSettingsProvider`, `LuminousCompanionBridge`, `LuminousSystemUISupport`, static RROs, `privapp-permissions`, `sysconfig`, `bootanimation`).
- **`aosp/device/luminous/luminous_generic/`**: Uses dedicated `PRODUCT_DEVICE := luminous_generic` across `luminous_arm64`, `luminous_gsi_arm64`, and `luminous_x86_64` so every target loads `device/luminous/luminous_generic/BoardConfig.mk` without colliding with AOSP `generic` boards. Private SELinux rules (`SYSTEM_EXT_PRIVATE_SEPOLICY_DIRS`) install into `system_ext`, remaining compatible with Treble GSI (`PRODUCT_RESTRICT_VENDOR_FILES := all`).
