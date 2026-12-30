package com.liquidos.designsystem.tokens

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Immutable
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * Optical elevation tiers for LIQUID GLASS materials.
 */
enum class GlassMaterial(
    val blurRadius: Dp,
    val elevation: Dp,
    val borderWidth: Dp,
) {
    ULTRA_THIN(blurRadius = 14.dp, elevation = 4.dp, borderWidth = 0.75.dp),
    THIN(blurRadius = 20.dp, elevation = 8.dp, borderWidth = 1.dp),
    REGULAR(blurRadius = 28.dp, elevation = 14.dp, borderWidth = 1.dp),
    THICK(blurRadius = 36.dp, elevation = 20.dp, borderWidth = 1.25.dp),
}

@Immutable
object LiquidShapes {
    val CardSmall = RoundedCornerShape(18.dp)
    val CardMedium = RoundedCornerShape(24.dp)
    val CardLarge = RoundedCornerShape(30.dp)
    val Button = RoundedCornerShape(16.dp)
    val Pill = RoundedCornerShape(50)
}

@Immutable
object LiquidSpacing {
    val Xs = 6.dp
    val Sm = 12.dp
    val Md = 16.dp
    val Lg = 24.dp
    val Xl = 32.dp
}

@Immutable
object LiquidTypography {
    /**
     * Optical type scale matched to iOS San Francisco (SF Pro) metrics.
     * Uses Android's clean SansSerif system family by default; drop a custom
     * neo-grotesque font (e.g. Inter) into res/font/ to override globally.
     */
    private val DisplayFamily = FontFamily.SansSerif
    private val BodyFamily = FontFamily.SansSerif

    val displayLarge = TextStyle(
        fontFamily = DisplayFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 42.sp,
        lineHeight = 45.sp,
        letterSpacing = (-1.6).sp,
        fontFeatureSettings = "tnum",
    )

    val titleLarge = TextStyle(
        fontFamily = DisplayFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 22.sp,
        lineHeight = 27.sp,
        letterSpacing = (-0.55).sp,
    )

    val titleMedium = TextStyle(
        fontFamily = DisplayFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 21.sp,
        letterSpacing = (-0.3).sp,
    )

    val bodyMedium = TextStyle(
        fontFamily = BodyFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 19.sp,
        letterSpacing = (-0.15).sp,
    )

    val labelMedium = TextStyle(
        fontFamily = BodyFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 12.sp,
        lineHeight = 15.sp,
        letterSpacing = 0.sp,
    )
}
