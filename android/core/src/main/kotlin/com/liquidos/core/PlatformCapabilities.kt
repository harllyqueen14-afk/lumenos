package com.liquidos.core

import android.os.Build

/**
 * Runtime detection of platform visual capabilities without assuming newer OS features.
 */
object PlatformCapabilities {

    /** True on Android 12 (API 31)+ where hardware-accelerated RenderEffect blur is supported. */
    val supportsRenderEffectBlur: Boolean
        get() = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S

    /** True on Android 12 (API 31)+ where WallpaperColors / Material You tokens are native. */
    val supportsDynamicColor: Boolean
        get() = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S

    /** True on Android 13 (API 33)+ where RuntimeShader (AGSL) custom glass refraction is available. */
    val supportsRuntimeShaders: Boolean
        get() = Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU

    val milestoneCatalog: List<ModuleCapability> = listOf(
        ModuleCapability(
            moduleName = "Liquid Glass Design System",
            tier = CapabilityTier.TIER_A_STANDARD,
            apiRequirement = "API 26+ (RenderEffect blur API 31+, frosted fallback API 26–30)",
        ),
        ModuleCapability(
            moduleName = "Home Screen & Launcher",
            tier = CapabilityTier.TIER_A_STANDARD,
            apiRequirement = "CATEGORY_HOME default launcher role (API 26+)",
        ),
        ModuleCapability(
            moduleName = "Settings Application",
            tier = CapabilityTier.TIER_A_STANDARD,
            apiRequirement = "Standard app settings; links out to protected system intents",
        ),
        ModuleCapability(
            moduleName = "Notification Center & Dynamic Island",
            tier = CapabilityTier.TIER_B_SPECIAL_PERMISSION,
            apiRequirement = "NotificationListenerService + optional SYSTEM_ALERT_WINDOW overlay",
            nonRootAlternative = "In-app floating pill + notification listener mirror",
        ),
        ModuleCapability(
            moduleName = "Control Center Gestures",
            tier = CapabilityTier.TIER_B_SPECIAL_PERMISSION,
            apiRequirement = "AccessibilityService + WRITE_SETTINGS (brightness, volume, quick intents)",
            nonRootAlternative = "Swipe-down sheet inside launcher & companion overlay",
        ),
        ModuleCapability(
            moduleName = "System Status Bar & Keyguard Lock Screen",
            tier = CapabilityTier.TIER_C_PRIVILEGED_ROM,
            apiRequirement = "SystemUI replacement requires AOSP / platform-signed build",
            nonRootAlternative = "Edge-to-edge custom chrome inside launcher; optional non-secure lock companion",
        ),
    )
}
