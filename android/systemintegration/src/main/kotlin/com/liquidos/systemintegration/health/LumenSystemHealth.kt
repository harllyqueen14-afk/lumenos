package com.liquidos.systemintegration.health

import com.liquidos.core.CapabilityTier
import com.liquidos.core.PlatformCapabilities

data class CapabilityStatusItem(
    val id: String,
    val title: String,
    val tier: CapabilityTier,
    val isReady: Boolean,
    val note: String,
)

/**
 * Aggregated read-only snapshot of LUMENOS non-root capabilities and user grants.
 */
data class LumenSystemHealth(
    val isDefaultHome: Boolean,
    val hasNotificationAccess: Boolean,
    val hasWriteSettings: Boolean,
    val hasOverlayPermission: Boolean,
    val hasUsageAccess: Boolean,
) {
    fun toItems(): List<CapabilityStatusItem> = listOf(
        CapabilityStatusItem(
            id = "render_blur",
            title = "Hardware RenderEffect Blur",
            tier = CapabilityTier.STANDARD_API,
            isReady = PlatformCapabilities.supportsRenderEffectBlur,
            note = if (PlatformCapabilities.supportsRenderEffectBlur) "API 31+ active" else "Frosted fallback active",
        ),
        CapabilityStatusItem(
            id = "role_home",
            title = "Default Home Launcher",
            tier = CapabilityTier.STANDARD_API,
            isReady = isDefaultHome,
            note = if (isDefaultHome) "Active ROLE_HOME" else "Tap to set as default",
        ),
        CapabilityStatusItem(
            id = "notif_listener",
            title = "Notification Listener",
            tier = CapabilityTier.SPECIAL_PERMISSION,
            isReady = hasNotificationAccess,
            note = if (hasNotificationAccess) "Live notifications synced" else "Grant Notification Access",
        ),
        CapabilityStatusItem(
            id = "write_settings",
            title = "Brightness & Rotation Control",
            tier = CapabilityTier.SPECIAL_PERMISSION,
            isReady = hasWriteSettings,
            note = if (hasWriteSettings) "WRITE_SETTINGS granted" else "Grant Modify System Settings",
        ),
        CapabilityStatusItem(
            id = "overlay",
            title = "Floating Dynamic Island",
            tier = CapabilityTier.SPECIAL_PERMISSION,
            isReady = hasOverlayPermission,
            note = if (hasOverlayPermission) "SYSTEM_ALERT_WINDOW active" else "In-launcher mode active",
        ),
        CapabilityStatusItem(
            id = "usage_stats",
            title = "Recent Apps History",
            tier = CapabilityTier.SPECIAL_PERMISSION,
            isReady = hasUsageAccess,
            note = if (hasUsageAccess) "UsageStatsManager active" else "Grant Usage Access",
        ),
        CapabilityStatusItem(
            id = "system_keyguard",
            title = "Secure PIN/Biometric Keyguard",
            tier = CapabilityTier.PRIVILEGED_SYSTEM,
            isReady = false,
            note = "AOSP / custom ROM only; ambient companion used instead",
        ),
    )
}
