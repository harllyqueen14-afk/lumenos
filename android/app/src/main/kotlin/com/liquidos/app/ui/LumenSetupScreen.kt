package com.liquidos.app.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.liquidos.designsystem.components.LiquidGlassSurface
import com.liquidos.designsystem.tokens.GlassMaterial
import com.liquidos.systemintegration.motion.MotionPreset
import com.liquidos.theme.LiquidThemeDefaults
import com.liquidos.theme.WallpaperPreset

/**
 * First-run setup wizard allowing users to pick appearance, motion feel,
 * and grant optional Tier A/B Android permissions before entering LUMENOS.
 */
@Composable
fun LumenSetupScreen(
    darkMode: Boolean,
    wallpaperPreset: WallpaperPreset,
    motionPreset: MotionPreset,
    isDefaultHome: Boolean,
    hasNotificationAccess: Boolean,
    hasUsageAccess: Boolean,
    onSelectDarkMode: (Boolean) -> Unit,
    onSelectWallpaper: (WallpaperPreset) -> Unit,
    onSelectMotionPreset: (MotionPreset) -> Unit,
    onRequestHomeRole: () -> Unit,
    onOpenNotificationSettings: () -> Unit,
    onOpenUsageAccessSettings: () -> Unit,
    onComplete: () -> Unit,
) {
    val palette = LiquidThemeDefaults.colors
    var step by remember { mutableIntStateOf(0) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(palette.background.copy(alpha = 0.94f))
            .safeDrawingPadding()
            .padding(horizontal = 24.dp, vertical = 20.dp),
        verticalArrangement = Arrangement.SpaceBetween,
    ) {
        // Step Progress Dots
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            repeat(3) { idx ->
                Box(
                    modifier = Modifier
                        .padding(horizontal = 4.dp)
                        .height(6.dp)
                        .size(width = if (idx == step) 24.dp else 6.dp, height = 6.dp)
                        .clip(CircleShape)
                        .background(
                            if (idx == step) palette.accent
                            else palette.onSurfaceTertiary.copy(alpha = 0.3f),
                        ),
                )
            }
        }

        AnimatedContent(
            targetState = step,
            label = "setupStep",
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(vertical = 24.dp),
        ) { currentStep ->
            when (currentStep) {
                0 -> {
                    Column(
                        verticalArrangement = Arrangement.spacedBy(18.dp),
                        modifier = Modifier.fillMaxSize(),
                    ) {
                        Text(
                            text = "Welcome to LUMENOS",
                            fontSize = 30.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = (-0.6).sp,
                            color = palette.onSurfacePrimary,
                        )
                        Text(
                            text = "Choose your appearance and wallpaper palette. You can change these anytime in Settings.",
                            fontSize = 15.sp,
                            color = palette.onSurfaceSecondary,
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            SelectableOptionCard(
                                label = "Light",
                                selected = !darkMode,
                                modifier = Modifier.weight(1f),
                                onClick = { onSelectDarkMode(false) },
                            )
                            SelectableOptionCard(
                                label = "Dark",
                                selected = darkMode,
                                modifier = Modifier.weight(1f),
                                onClick = { onSelectDarkMode(true) },
                            )
                        }
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            WallpaperPreset.entries.forEach { wp ->
                                SelectableOptionCard(
                                    label = wp.displayName,
                                    selected = wp == wallpaperPreset,
                                    modifier = Modifier.fillMaxWidth(),
                                    onClick = { onSelectWallpaper(wp) },
                                )
                            }
                        }
                    }
                }

                1 -> {
                    Column(
                        verticalArrangement = Arrangement.spacedBy(18.dp),
                        modifier = Modifier.fillMaxSize(),
                    ) {
                        Text(
                            text = "Motion Feel",
                            fontSize = 30.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = (-0.6).sp,
                            color = palette.onSurfacePrimary,
                        )
                        Text(
                            text = "Pick the spring responsiveness used for Control Center, Notifications, and overlays.",
                            fontSize = 15.sp,
                            color = palette.onSurfaceSecondary,
                        )
                        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            MotionPreset.entries.forEach { preset ->
                                SelectableOptionCard(
                                    label = preset.displayName,
                                    selected = preset == motionPreset,
                                    modifier = Modifier.fillMaxWidth(),
                                    onClick = { onSelectMotionPreset(preset) },
                                )
                            }
                        }
                    }
                }

                else -> {
                    Column(
                        verticalArrangement = Arrangement.spacedBy(14.dp),
                        modifier = Modifier.fillMaxSize(),
                    ) {
                        Text(
                            text = "Optional Setup",
                            fontSize = 30.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = (-0.6).sp,
                            color = palette.onSurfacePrimary,
                        )
                        Text(
                            text = "Enable standard non-root roles and permissions for the full experience.",
                            fontSize = 15.sp,
                            color = palette.onSurfaceSecondary,
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        SetupPermissionRow(
                            icon = Icons.Rounded.Home,
                            title = "Default Home Launcher",
                            granted = isDefaultHome,
                            onClick = onRequestHomeRole,
                        )
                        SetupPermissionRow(
                            icon = Icons.Rounded.Notifications,
                            title = "Notification Access",
                            granted = hasNotificationAccess,
                            onClick = onOpenNotificationSettings,
                        )
                        SetupPermissionRow(
                            icon = Icons.Rounded.Tune,
                            title = "Usage Access (Recents)",
                            granted = hasUsageAccess,
                            onClick = onOpenUsageAccessSettings,
                        )
                    }
                }
            }
        }

        // Bottom Navigation
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            if (step > 0) {
                Box(
                    modifier = Modifier
                        .height(52.dp)
                        .weight(1f)
                        .clip(RoundedCornerShape(16.dp))
                        .background(palette.onSurfaceTertiary.copy(alpha = 0.14f))
                        .clickable { step -= 1 },
                    contentAlignment = Alignment.Center,
                ) {
                    Text("Back", fontWeight = FontWeight.SemiBold, color = palette.onSurfacePrimary)
                }
            }
            Box(
                modifier = Modifier
                    .height(52.dp)
                    .weight(if (step > 0) 2f else 1f)
                    .clip(RoundedCornerShape(16.dp))
                    .background(palette.accent)
                    .clickable {
                        if (step < 2) step += 1 else onComplete()
                    },
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = if (step < 2) "Continue" else "Enter LUMENOS",
                    fontWeight = FontWeight.SemiBold,
                    color = Color.White,
                )
            }
        }
    }
}

@Composable
private fun SelectableOptionCard(
    label: String,
    selected: Boolean,
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
) {
    val palette = LiquidThemeDefaults.colors
    LiquidGlassSurface(
        material = if (selected) GlassMaterial.REGULAR else GlassMaterial.ULTRA_THIN,
        cornerRadiusOverride = 18.dp,
        modifier = modifier
            .height(56.dp)
            .border(
                width = if (selected) 1.5.dp else 0.dp,
                color = if (selected) palette.accent else Color.Transparent,
                shape = RoundedCornerShape(18.dp),
            )
            .clickable { onClick() },
    ) {
        Row(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(label, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, color = palette.onSurfacePrimary)
            if (selected) {
                Icon(Icons.Rounded.Check, contentDescription = null, tint = palette.accent, modifier = Modifier.size(18.dp))
            }
        }
    }
}

@Composable
private fun SetupPermissionRow(
    icon: ImageVector,
    title: String,
    granted: Boolean,
    onClick: () -> Unit,
) {
    val palette = LiquidThemeDefaults.colors
    LiquidGlassSurface(
        material = GlassMaterial.THIN,
        cornerRadiusOverride = 18.dp,
        modifier = Modifier
            .fillMaxWidth()
            .height(64.dp)
            .clickable { onClick() },
    ) {
        Row(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Icon(icon, contentDescription = null, tint = if (granted) Color(0xFF34C759) else palette.accent)
            Text(title, fontSize = 15.sp, fontWeight = FontWeight.Medium, color = palette.onSurfacePrimary, modifier = Modifier.weight(1f))
            Text(
                text = if (granted) "Ready" else "Set",
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
                color = if (granted) Color(0xFF34C759) else palette.accent,
            )
        }
    }
}
