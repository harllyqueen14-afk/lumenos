package com.liquidos.feature.settings.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Bluetooth
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Image
import androidx.compose.material.icons.rounded.Layers
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.Smartphone
import androidx.compose.material.icons.rounded.Speed
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material.icons.rounded.Wifi
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.liquidos.theme.LiquidThemeDefaults
import com.liquidos.theme.WallpaperPreset

/**
 * Authentic iOS-style grouped inset Settings screen for LUMENOS.
 */
@Composable
fun LiquidSettingsScreen(
    darkMode: Boolean,
    dynamicColor: Boolean,
    wallpaperPreset: WallpaperPreset,
    isDefaultHome: Boolean,
    hasNotificationAccess: Boolean,
    hasWriteSettings: Boolean,
    hasOverlayPermission: Boolean,
    hasUsageAccess: Boolean = false,
    motionPresetLabel: String = "Fluid",
    reducedMotion: Boolean = false,
    profileName: String = "Guest Profile",
    osModeLabel: String = "User-Space Shell (Launcher Mode)",
    onToggleDarkMode: (Boolean) -> Unit,
    onToggleDynamicColor: (Boolean) -> Unit,
    onSelectWallpaper: (WallpaperPreset) -> Unit,
    onCycleMotionPreset: () -> Unit = {},
    onToggleReducedMotion: (Boolean) -> Unit = {},
    onRequestHomeRole: () -> Unit,
    onOpenNotificationSettings: () -> Unit,
    onOpenWriteSettings: () -> Unit,
    onOpenOverlaySettings: () -> Unit,
    onOpenUsageAccessSettings: () -> Unit = {},
    onOpenSystemHealth: () -> Unit = {},
    onOpenSystemSettings: () -> Unit,
    onReplayFirstBootSetup: () -> Unit = {},
    onRebootDevice: () -> Unit = {},
    onClose: () -> Unit,
) {
    val isDark = LiquidThemeDefaults.colors.isDark
    val bgColor = if (isDark) Color(0xFF000000) else Color(0xFFF2F2F7)
    val cardColor = if (isDark) Color(0xFF1C1C1E) else Color.White
    val textPrimary = if (isDark) Color.White else Color.Black
    val textSecondary = Color(0xFF8E8E93)
    val dividerColor = if (isDark) Color(0x1FFFFFFF) else Color(0x243C3C43)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(bgColor)
            .safeDrawingPadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp),
    ) {
        // Large iOS Title Bar
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                text = "Settings",
                fontSize = 32.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = (-0.5).sp,
                color = textPrimary,
            )
            Box(
                modifier = Modifier
                    .size(32.dp)
                    .clip(CircleShape)
                    .background(if (isDark) Color(0xFF2C2C2E) else Color(0xFFE5E5EA))
                    .clickable { onClose() },
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = Icons.Rounded.Close,
                    contentDescription = "Close Settings",
                    tint = textPrimary,
                    modifier = Modifier.size(16.dp),
                )
            }
        }

        // LUMINOUS Profile / System Card
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(14.dp))
                .background(cardColor)
                .clickable { onOpenSystemHealth() }
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(CircleShape)
                    .background(
                        Brush.linearGradient(
                            listOf(Color(0xFF38BDF8), Color(0xFF3B82F6), Color(0xFF4F46E5)),
                        ),
                    ),
                contentAlignment = Alignment.Center,
            ) {
                Icon(Icons.Rounded.Smartphone, contentDescription = null, tint = Color.White)
            }
            Column(modifier = Modifier.weight(1f)) {
                Text("LUMINOUS · $profileName", fontSize = 17.sp, fontWeight = FontWeight.SemiBold, color = textPrimary)
                Text(osModeLabel, fontSize = 13.sp, color = textSecondary)
            }
            Icon(Icons.Rounded.ChevronRight, contentDescription = null, tint = textSecondary)
        }

        // Group 1: Connectivity
        IosSettingsGroup(cardColor = cardColor) {
            IosNavRow(Icons.Rounded.Wifi, Color(0xFF007AFF), "Wi-Fi", "Panel", textPrimary, textSecondary, onOpenSystemSettings)
            IosDivider(dividerColor)
            IosNavRow(Icons.Rounded.Bluetooth, Color(0xFF007AFF), "Bluetooth", "Settings", textPrimary, textSecondary, onOpenSystemSettings)
            IosDivider(dividerColor)
            IosNavRow(Icons.Rounded.Notifications, Color(0xFFFF3B30), "Notifications", if (hasNotificationAccess) "Allowed" else "Grant", textPrimary, textSecondary, onOpenNotificationSettings)
            IosDivider(dividerColor)
            IosNavRow(Icons.Rounded.Tune, Color(0xFF8E8E93), "Control Center", "Active", textPrimary, textSecondary, onOpenWriteSettings)
        }

        // Group 2: Display & Wallpaper
        IosSettingsGroup(cardColor = cardColor) {
            IosToggleRow(Icons.Rounded.DarkMode, Color(0xFF007AFF), "Dark Mode", darkMode, textPrimary, onToggleDarkMode)
            IosDivider(dividerColor)
            IosToggleRow(Icons.Rounded.Layers, Color(0xFF5856D6), "Dynamic Accent", dynamicColor, textPrimary, onToggleDynamicColor)
            IosDivider(dividerColor)
            IosNavRow(Icons.Rounded.Image, Color(0xFF32ADE6), "Wallpaper", wallpaperPreset.displayName, textPrimary, textSecondary) {
                val next = WallpaperPreset.entries[(wallpaperPreset.ordinal + 1) % WallpaperPreset.entries.size]
                onSelectWallpaper(next)
            }
            IosDivider(dividerColor)
            IosNavRow(Icons.Rounded.Speed, Color(0xFF5AC8FA), "Motion Feel", motionPresetLabel, textPrimary, textSecondary, onCycleMotionPreset)
            IosDivider(dividerColor)
            IosToggleRow(Icons.Rounded.Speed, Color(0xFF8E8E93), "Reduce Motion", reducedMotion, textPrimary, onToggleReducedMotion)
        }

        // Group 3: OS Mode, Roles & System
        IosSettingsGroup(cardColor = cardColor) {
            IosNavRow(Icons.Rounded.Home, Color(0xFF34C759), "Default Home App", if (isDefaultHome) "LUMINOUS" else "Set", textPrimary, textSecondary, onRequestHomeRole)
            IosDivider(dividerColor)
            IosNavRow(Icons.Rounded.Shield, Color(0xFFFF9500), "Permissions", if (hasWriteSettings && hasOverlayPermission) "Ready" else "Review", textPrimary, textSecondary, onOpenOverlaySettings)
            IosDivider(dividerColor)
            IosNavRow(Icons.Rounded.Layers, Color(0xFF5856D6), "Usage Access (Recents)", if (hasUsageAccess) "Allowed" else "Grant", textPrimary, textSecondary, onOpenUsageAccessSettings)
            IosDivider(dividerColor)
            IosNavRow(Icons.Rounded.Shield, Color(0xFF34C759), "OS Mode & Readiness", "Inspect", textPrimary, textSecondary, onOpenSystemHealth)
            IosDivider(dividerColor)
            IosNavRow(Icons.Rounded.Smartphone, Color(0xFF007AFF), "Replay First-Boot Setup", "OOBE", textPrimary, textSecondary, onReplayFirstBootSetup)
            IosDivider(dividerColor)
            IosNavRow(Icons.Rounded.Settings, Color(0xFFFF3B30), "Restart Device", "System", textPrimary, textSecondary, onRebootDevice)
            IosDivider(dividerColor)
            IosNavRow(Icons.Rounded.Settings, Color(0xFF8E8E93), "Android Settings", "Open", textPrimary, textSecondary, onOpenSystemSettings)
        }

        Spacer(modifier = Modifier.height(16.dp))
    }
}

@Composable
private fun IosSettingsGroup(
    cardColor: Color,
    content: @Composable () -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(cardColor),
    ) {
        content()
    }
}

@Composable
private fun IosIconBadge(icon: ImageVector, bg: Color) {
    Box(
        modifier = Modifier
            .size(28.dp)
            .clip(RoundedCornerShape(7.dp))
            .background(bg),
        contentAlignment = Alignment.Center,
    ) {
        Icon(imageVector = icon, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
    }
}

@Composable
private fun IosNavRow(
    icon: ImageVector,
    iconBg: Color,
    title: String,
    value: String,
    textPrimary: Color,
    textSecondary: Color,
    onClick: () -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() }
            .padding(horizontal = 14.dp, vertical = 11.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        IosIconBadge(icon, iconBg)
        Text(text = title, fontSize = 15.sp, color = textPrimary, modifier = Modifier.weight(1f))
        Text(text = value, fontSize = 14.sp, color = textSecondary)
        Icon(
            imageVector = Icons.Rounded.ChevronRight,
            contentDescription = null,
            tint = textSecondary.copy(alpha = 0.65f),
            modifier = Modifier.size(18.dp),
        )
    }
}

@Composable
private fun IosToggleRow(
    icon: ImageVector,
    iconBg: Color,
    title: String,
    checked: Boolean,
    textPrimary: Color,
    onCheckedChange: (Boolean) -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 14.dp, vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        IosIconBadge(icon, iconBg)
        Text(text = title, fontSize = 15.sp, color = textPrimary, modifier = Modifier.weight(1f))
        Switch(
            checked = checked,
            onCheckedChange = onCheckedChange,
            colors = SwitchDefaults.colors(
                checkedThumbColor = Color.White,
                checkedTrackColor = Color(0xFF34C759),
            ),
        )
    }
}

@Composable
private fun IosDivider(color: Color) {
    HorizontalDivider(
        modifier = Modifier.padding(start = 54.dp),
        thickness = 0.5.dp,
        color = color,
    )
}
