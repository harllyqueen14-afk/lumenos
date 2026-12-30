package com.liquidos.theme

import android.content.Context
import android.os.Build
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import com.liquidos.core.PlatformCapabilities

val LocalLiquidColors = staticCompositionLocalOf { LiquidPalettes.LightAurora }

/**
 * Resolves a LiquidColorPalette using optional Android 12+ Wallpaper dynamic colors.
 */
fun resolveLiquidPalette(
    context: Context,
    darkTheme: Boolean,
    dynamicWallpaperColor: Boolean,
    wallpaperPreset: WallpaperPreset = WallpaperPreset.AURORA_LIGHT,
): LiquidColorPalette {
    val base = if (darkTheme) LiquidPalettes.DarkObsidian else LiquidPalettes.LightAurora

    val presetAccent = when (wallpaperPreset) {
        WallpaperPreset.BOTANICAL_MIST -> LiquidPalettes.botanicalAccentFor(darkTheme)
        else -> base.accent
    }

    if (dynamicWallpaperColor && PlatformCapabilities.supportsDynamicColor) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val scheme: ColorScheme = if (darkTheme) {
                dynamicDarkColorScheme(context)
            } else {
                dynamicLightColorScheme(context)
            }
            return base.copy(
                accent = scheme.primary,
                accentSoft = scheme.primary.copy(alpha = if (darkTheme) 0.22f else 0.14f),
                onAccent = scheme.onPrimary,
            )
        }
    }

    return base.copy(
        accent = presetAccent,
        accentSoft = presetAccent.copy(alpha = if (darkTheme) 0.22f else 0.14f),
        onAccent = if (darkTheme) Color(0xFF061529) else Color.White,
    )
}

@Composable
fun LiquidTheme(
    palette: LiquidColorPalette = LiquidPalettes.LightAurora,
    content: @Composable () -> Unit,
) {
    CompositionLocalProvider(LocalLiquidColors provides palette) {
        content()
    }
}

object LiquidThemeDefaults {
    val colors: LiquidColorPalette
        @Composable
        @ReadOnlyComposable
        get() = LocalLiquidColors.current
}
