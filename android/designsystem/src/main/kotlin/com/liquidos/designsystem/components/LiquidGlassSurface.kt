package com.liquidos.designsystem.components

import android.graphics.RenderEffect
import android.graphics.Shader
import android.os.Build
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.asComposeRenderEffect
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.liquidos.core.PlatformCapabilities
import com.liquidos.designsystem.tokens.GlassMaterial
import com.liquidos.designsystem.tokens.LiquidShapes
import com.liquidos.theme.LiquidThemeDefaults

/**
 * Core translucent LIQUID GLASS surface.
 *
 * Applies hardware-accelerated blur via RenderEffect on Android 12 (API 31)+
 * for backdrop layers, and gracefully falls back to layered frosted opacity
 * with directional specular rim lighting on API 26–30.
 */
@Composable
fun LiquidGlassSurface(
    modifier: Modifier = Modifier,
    material: GlassMaterial = GlassMaterial.REGULAR,
    shape: Shape = LiquidShapes.CardMedium,
    cornerRadiusOverride: Dp? = null,
    opacityScale: Float = 1f,
    rimIntensity: Float = 1f,
    content: @Composable BoxScope.() -> Unit,
) {
    val palette = LiquidThemeDefaults.colors
    val resolvedShape = cornerRadiusOverride?.let { RoundedCornerShape(it) } ?: shape

    val baseFill: Color = when (material) {
        GlassMaterial.ULTRA_THIN -> palette.surfaceUltraThin
        GlassMaterial.THIN -> palette.surfaceThin
        GlassMaterial.REGULAR -> palette.surfaceRegular
        GlassMaterial.THICK -> palette.surfaceThick
    }

    val topTint = baseFill.copy(alpha = (baseFill.alpha * opacityScale * 1.12f).coerceIn(0.08f, 0.92f))
    val bottomTint = baseFill.copy(alpha = (baseFill.alpha * opacityScale * 0.84f).coerceIn(0.06f, 0.86f))

    val rimBrush = Brush.linearGradient(
        colors = listOf(
            palette.rimLightTopLeft.copy(alpha = (palette.rimLightTopLeft.alpha * rimIntensity).coerceIn(0f, 1f)),
            palette.rimLightTopLeft.copy(alpha = (palette.rimLightTopLeft.alpha * 0.25f * rimIntensity).coerceIn(0f, 1f)),
            palette.rimLightBottomRight.copy(alpha = (palette.rimLightBottomRight.alpha * rimIntensity).coerceIn(0f, 1f)),
        ),
    )

    Box(
        modifier = modifier
            .shadow(
                elevation = material.elevation,
                shape = resolvedShape,
                ambientColor = palette.shadowAmbient,
                spotColor = palette.shadowAmbient,
            )
            .clip(resolvedShape)
            .background(
                brush = Brush.verticalGradient(colors = listOf(topTint, bottomTint)),
            )
            .border(
                width = material.borderWidth,
                brush = rimBrush,
                shape = resolvedShape,
            ),
        content = content,
    )
}

/**
 * Helper modifier for blurring a wallpaper or sibling backdrop layer on API 31+.
 */
fun Modifier.liquidBackdropBlur(radiusPx: Float): Modifier {
    return if (PlatformCapabilities.supportsRenderEffectBlur && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        this.graphicsLayer {
            renderEffect = RenderEffect.createBlurEffect(
                radiusPx.coerceAtLeast(1f),
                radiusPx.coerceAtLeast(1f),
                Shader.TileMode.CLAMP,
            ).asComposeRenderEffect()
        }
    } else {
        this
    }
}
