package com.liquidos.app.ui

import androidx.compose.foundation.background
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Brightness4
import androidx.compose.material.icons.rounded.Layers
import androidx.compose.material.icons.rounded.Palette
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.liquidos.core.PlatformCapabilities
import com.liquidos.designsystem.components.LiquidButtonVariant
import com.liquidos.designsystem.components.LiquidGlassButton
import com.liquidos.designsystem.components.LiquidGlassIconButton
import com.liquidos.designsystem.components.LiquidGlassPanel
import com.liquidos.designsystem.components.LiquidGlassSegmentedControl
import com.liquidos.designsystem.components.LiquidGlassSlider
import com.liquidos.designsystem.components.LiquidGlassSurface
import com.liquidos.designsystem.components.LiquidGlassToggle
import com.liquidos.designsystem.components.liquidBackdropBlur
import com.liquidos.designsystem.tokens.GlassMaterial
import com.liquidos.designsystem.tokens.LiquidSpacing
import com.liquidos.designsystem.tokens.LiquidTypography
import com.liquidos.theme.LiquidPalettes
import com.liquidos.theme.LiquidTheme
import com.liquidos.theme.LiquidThemeDefaults
import com.liquidos.theme.WallpaperPreset

@Composable
fun LiquidPreviewScreen(
    darkMode: Boolean,
    onToggleDarkMode: (Boolean) -> Unit,
    dynamicColor: Boolean,
    onToggleDynamicColor: (Boolean) -> Unit,
    wallpaperPreset: WallpaperPreset,
    onSelectWallpaper: (WallpaperPreset) -> Unit,
) {
    val palette = LiquidThemeDefaults.colors
    var blurStrength by remember { mutableFloatStateOf(0.65f) }
    var notificationsEnabled by remember { mutableStateOf(true) }

    Box(modifier = Modifier.fillMaxSize()) {
        // Blurred ambient optical backdrop
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    brush = Brush.linearGradient(
                        colors = listOf(
                            palette.background,
                            palette.ambientGlowPrimary,
                            palette.ambientGlowSecondary,
                            palette.background,
                        ),
                    ),
                )
                .liquidBackdropBlur(radiusPx = blurStrength * 40f),
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .safeDrawingPadding()
                .verticalScroll(rememberScrollState())
                .padding(LiquidSpacing.Md),
            verticalArrangement = Arrangement.spacedBy(LiquidSpacing.Md),
        ) {
            // Hero Header Surface
            LiquidGlassSurface(
                material = GlassMaterial.REGULAR,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    modifier = Modifier.padding(LiquidSpacing.Lg),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Text(
                        text = "LUMENOS · Milestone 1",
                        style = LiquidTypography.labelMedium,
                        color = palette.onSurfaceTertiary,
                    )
                    Text(
                        text = "09:41",
                        style = LiquidTypography.displayLarge,
                        color = palette.onSurfacePrimary,
                    )
                    Text(
                        text = "Translucent optical materials with directional rim lighting and adaptive depth.",
                        style = LiquidTypography.bodyMedium,
                        color = palette.onSurfaceSecondary,
                    )
                }
            }

            // Glass Buttons Row
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(LiquidSpacing.Sm),
            ) {
                LiquidGlassButton(
                    text = "Primary",
                    variant = LiquidButtonVariant.PRIMARY,
                    onClick = { onToggleDarkMode(!darkMode) },
                    modifier = Modifier.weight(1f),
                )
                LiquidGlassButton(
                    text = "Frosted",
                    variant = LiquidButtonVariant.SECONDARY,
                    onClick = { onToggleDynamicColor(!dynamicColor) },
                    modifier = Modifier.weight(1f),
                )
            }

            // Icon Action Row
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                LiquidGlassIconButton(active = darkMode, onClick = { onToggleDarkMode(!darkMode) }) {
                    Icon(Icons.Rounded.Brightness4, contentDescription = "Toggle theme")
                }
                LiquidGlassIconButton(active = dynamicColor, onClick = { onToggleDynamicColor(!dynamicColor) }) {
                    Icon(Icons.Rounded.Palette, contentDescription = "Dynamic wallpaper color")
                }
                LiquidGlassIconButton(onClick = { blurStrength = if (blurStrength > 0.5f) 0.25f else 0.85f }) {
                    Icon(Icons.Rounded.Layers, contentDescription = "Toggle blur strength")
                }
                LiquidGlassIconButton(active = notificationsEnabled, onClick = { notificationsEnabled = !notificationsEnabled }) {
                    Icon(Icons.Rounded.Tune, contentDescription = "Controls")
                }
            }

            // Interactive Material Panel
            LiquidGlassPanel(
                title = "Material Controls",
                subtitle = if (PlatformCapabilities.supportsRenderEffectBlur) {
                    "Hardware RenderEffect blur active (API 31+)"
                } else {
                    "Layered frosted opacity fallback (API 26–30)"
                },
                material = GlassMaterial.THIN,
            ) {
                LiquidGlassSegmentedControl(
                    options = WallpaperPreset.entries,
                    selected = wallpaperPreset,
                    onSelect = onSelectWallpaper,
                    labelFor = {
                        when (it) {
                            WallpaperPreset.AURORA_LIGHT -> "Aurora"
                            WallpaperPreset.OBSIDIAN_DARK -> "Obsidian"
                            WallpaperPreset.BOTANICAL_MIST -> "Botanical"
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = "Adaptive glass notifications",
                        style = LiquidTypography.bodyMedium,
                        color = palette.onSurfacePrimary,
                    )
                    LiquidGlassToggle(
                        checked = notificationsEnabled,
                        onCheckedChange = { notificationsEnabled = it },
                    )
                }

                Column {
                    Text(
                        text = "Backdrop blur radius: ${(blurStrength * 40).toInt()} px",
                        style = LiquidTypography.labelMedium,
                        color = palette.onSurfaceSecondary,
                    )
                    LiquidGlassSlider(
                        value = blurStrength,
                        onValueChange = { blurStrength = it },
                    )
                }
            }

            Spacer(modifier = Modifier.height(LiquidSpacing.Lg))
        }
    }
}

@Preview(showBackground = true)
@Composable
private fun LiquidPreviewLight() {
    LiquidTheme(palette = LiquidPalettes.LightAurora) {
        LiquidPreviewScreen(
            darkMode = false,
            onToggleDarkMode = {},
            dynamicColor = true,
            onToggleDynamicColor = {},
            wallpaperPreset = WallpaperPreset.AURORA_LIGHT,
            onSelectWallpaper = {},
        )
    }
}
