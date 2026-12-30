package com.liquidos.theme

import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color

/**
 * Semantic color contract for LIQUID OS surfaces, typography, and refraction rims.
 */
@Immutable
data class LiquidColorPalette(
    val isDark: Boolean,
    val background: Color,
    val ambientGlowPrimary: Color,
    val ambientGlowSecondary: Color,
    val surfaceUltraThin: Color,
    val surfaceThin: Color,
    val surfaceRegular: Color,
    val surfaceThick: Color,
    val rimLightTopLeft: Color,
    val rimLightBottomRight: Color,
    val shadowAmbient: Color,
    val onSurfacePrimary: Color,
    val onSurfaceSecondary: Color,
    val onSurfaceTertiary: Color,
    val accent: Color,
    val accentSoft: Color,
    val onAccent: Color,
    val hairlineDivider: Color,
    val destructive: Color,
)

enum class WallpaperPreset(val displayName: String) {
    AURORA_LIGHT("Aurora Glass"),
    OBSIDIAN_DARK("Obsidian Smoked"),
    BOTANICAL_MIST("Botanical Mist"),
}

object LiquidPalettes {
    val LightAurora = LiquidColorPalette(
        isDark = false,
        background = Color(0xFFF1F5FA),
        ambientGlowPrimary = Color(0x5584C5F4),
        ambientGlowSecondary = Color(0x40E2EBF5),
        surfaceUltraThin = Color(0x59FFFFFF),
        surfaceThin = Color(0x78FFFFFF),
        surfaceRegular = Color(0x96FFFFFF),
        surfaceThick = Color(0xB8FFFFFF),
        rimLightTopLeft = Color(0xD9FFFFFF),
        rimLightBottomRight = Color(0x3364748B),
        shadowAmbient = Color(0x1C0F172A),
        onSurfacePrimary = Color(0xFF0F172A),
        onSurfaceSecondary = Color(0xFF334155),
        onSurfaceTertiary = Color(0xFF64748B),
        accent = Color(0xFF0A6ED1),
        accentSoft = Color(0x240A6ED1),
        onAccent = Color(0xFFFFFFFF),
        hairlineDivider = Color(0x1A0F172A),
        destructive = Color(0xFFC62828),
    )

    val DarkObsidian = LiquidColorPalette(
        isDark = true,
        background = Color(0xFF0A0F18),
        ambientGlowPrimary = Color(0x4038BDF8),
        ambientGlowSecondary = Color(0x331E293B),
        surfaceUltraThin = Color(0x241E293B),
        surfaceThin = Color(0x381E293B),
        surfaceRegular = Color(0x521E293B),
        surfaceThick = Color(0x701E293B),
        rimLightTopLeft = Color(0x40FFFFFF),
        rimLightBottomRight = Color(0x14FFFFFF),
        shadowAmbient = Color(0x66000000),
        onSurfacePrimary = Color(0xFFF1F5F9),
        onSurfaceSecondary = Color(0xFFCBD5E1),
        onSurfaceTertiary = Color(0xFF94A3B8),
        accent = Color(0xFF5FA8FF),
        accentSoft = Color(0x335FA8FF),
        onAccent = Color(0xFF061529),
        hairlineDivider = Color(0x1FFFFFFF),
        destructive = Color(0xFFEF5350),
    )

    fun botanicalAccentFor(isDark: Boolean): Color =
        if (isDark) Color(0xFF6EE7B7) else Color(0xFF1F7A65)
}
