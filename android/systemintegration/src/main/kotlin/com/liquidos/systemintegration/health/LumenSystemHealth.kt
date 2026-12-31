package com.liquidos.systemintegration.health

import com.liquidos.core.CapabilityTier
import com.liquidos.core.OsPrivilegeMode
import com.liquidos.core.PlatformCapabilities

data class CapabilityStatusItem(
    val id: String,
    val title: String,
    val tier: CapabilityTier,
    val isReady: Boolean,
    val note: String,
)

/**
 * Aggregated read-only snapshot of LUMINOUS OS execution privilege, system grants, and hardware status.
 */
data class LumenSystemHealth(
    val isDefaultHome: Boolean,
    val hasNotificationAccess: Boolean,
    val hasWriteSettings: Boolean,
    val hasOverlayPermission: Boolean,
    val hasUsageAccess: Boolean,
    val privilegeMode: OsPrivilegeMode = OsPrivilegeMode.STANDARD_USER_SHELL,
    val hasWriteSecureSettings: Boolean = false,
    val isDeviceProvisioned: Boolean = true,
) {
    fun toItems(): List<CapabilityStatusItem> = listOf(
        CapabilityStatusItem(
            id = "os_privilege_mode",
            title = privilegeMode.label,
            tier = CapabilityTier.TIER_C_PRIVILEGED_ROM,
            isReady = privilegeMode != OsPrivilegeMode.STANDARD_USER_SHELL,
            note = privilegeMode.description,
        ),
        CapabilityStatusItem(
            id = "render_blur",
            title = "Hardware RenderEffect Blur",
            tier = CapabilityTier.TIER_A_STANDARD,
            isReady = PlatformCapabilities.supportsRenderEffectBlur,
            note = if (PlatformCapabilities.supportsRenderEffectBlur) "API 31+ active" else "Frosted fallback active",
        ),
        CapabilityStatusItem(
            id = "role_home",
            title = "Primary Home Shell",
            tier = CapabilityTier.TIER_A_STANDARD,
            isReady = isDefaultHome,
            note = if (isDefaultHome) "Active ROLE_HOME" else "Tap to set as default",
        ),
        CapabilityStatusItem(
            id = "notif_listener",
            title = "Notification Listener",
            tier = CapabilityTier.TIER_B_SPECIAL_PERMISSION,
            isReady = hasNotificationAccess,
            note = if (hasNotificationAccess) "Live notifications synced" else "Grant Notification Access",
        ),
        CapabilityStatusItem(
            id = "write_settings",
            title = "Brightness & Rotation Control",
            tier = CapabilityTier.TIER_B_SPECIAL_PERMISSION,
            isReady = hasWriteSettings,
            note = if (hasWriteSettings) "WRITE_SETTINGS granted" else "Grant Modify System Settings",
        ),
        CapabilityStatusItem(
            id = "write_secure_settings",
            title = "System Setup & Clock Write",
            tier = CapabilityTier.TIER_C_PRIVILEGED_ROM,
            isReady = hasWriteSecureSettings,
            note = if (hasWriteSecureSettings) "WRITE_SECURE_SETTINGS active" else "Requires /system/priv-app or ADB pm grant",
        ),
        CapabilityStatusItem(
            id = "overlay",
            title = "Floating Dynamic Island",
            tier = CapabilityTier.TIER_B_SPECIAL_PERMISSION,
            isReady = hasOverlayPermission,
            note = if (hasOverlayPermission) "SYSTEM_ALERT_WINDOW active" else "In-launcher mode active",
        ),
        CapabilityStatusItem(
            id = "usage_stats",
            title = "Recent Apps History",
            tier = CapabilityTier.TIER_B_SPECIAL_PERMISSION,
            isReady = hasUsageAccess,
            note = if (hasUsageAccess) "UsageStatsManager active" else "Grant Usage Access",
        ),
        CapabilityStatusItem(
            id = "system_keyguard",
            title = "System Provisioning & Keyguard",
            tier = CapabilityTier.TIER_C_PRIVILEGED_ROM,
            isReady = privilegeMode == OsPrivilegeMode.AOSP_PRIVILEGED_SYSTEM && isDeviceProvisioned,
            note = if (privilegeMode == OsPrivilegeMode.AOSP_PRIVILEGED_SYSTEM) {
                "Running as AOSP priv-app system shell"
            } else {
                "Ambient companion active; full keyguard requires AOSP ROM build"
            },
        ),
    )
}
