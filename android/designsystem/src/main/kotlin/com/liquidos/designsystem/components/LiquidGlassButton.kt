package com.liquidos.designsystem.components

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.liquidos.designsystem.tokens.GlassMaterial
import com.liquidos.designsystem.tokens.LiquidShapes
import com.liquidos.designsystem.tokens.LiquidTypography
import com.liquidos.theme.LiquidThemeDefaults

enum class LiquidButtonVariant {
    PRIMARY,
    SECONDARY,
    SUBTLE,
}

@Composable
fun LiquidGlassButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    variant: LiquidButtonVariant = LiquidButtonVariant.SECONDARY,
    enabled: Boolean = true,
    leadingIcon: (@Composable () -> Unit)? = null,
) {
    val palette = LiquidThemeDefaults.colors
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()

    val scale by animateFloatAsState(
        targetValue = if (pressed) 0.96f else 1f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "liquidButtonScale",
    )

    val containerBrush = when (variant) {
        LiquidButtonVariant.PRIMARY -> Brush.verticalGradient(
            listOf(
                palette.accent.copy(alpha = 0.95f),
                palette.accent.copy(alpha = 0.82f),
            ),
        )
        LiquidButtonVariant.SECONDARY -> Brush.verticalGradient(
            listOf(
                palette.surfaceRegular,
                palette.surfaceThin,
            ),
        )
        LiquidButtonVariant.SUBTLE -> Brush.verticalGradient(
            listOf(
                palette.surfaceUltraThin,
                palette.surfaceUltraThin.copy(alpha = palette.surfaceUltraThin.alpha * 0.6f),
            ),
        )
    }

    val contentColor: Color = when (variant) {
        LiquidButtonVariant.PRIMARY -> palette.onAccent
        LiquidButtonVariant.SECONDARY -> palette.onSurfacePrimary
        LiquidButtonVariant.SUBTLE -> palette.onSurfaceSecondary
    }

    val borderColor: Color = when (variant) {
        LiquidButtonVariant.PRIMARY -> Color.White.copy(alpha = 0.35f)
        else -> palette.rimLightTopLeft.copy(alpha = 0.68f)
    }

    Row(
        modifier = modifier
            .graphicsLayer {
                scaleX = scale
                scaleY = scale
                alpha = if (enabled) 1f else 0.5f
            }
            .defaultMinSize(minHeight = 44.dp)
            .clip(LiquidShapes.Button)
            .background(containerBrush)
            .border(width = 1.dp, color = borderColor, shape = LiquidShapes.Button)
            .clickable(
                enabled = enabled,
                interactionSource = interactionSource,
                indication = null,
                onClick = onClick,
            )
            .padding(PaddingValues(horizontal = 20.dp, vertical = 10.dp)),
        horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        CompositionLocalProvider(LocalContentColor provides contentColor) {
            leadingIcon?.invoke()
            Text(
                text = text,
                style = LiquidTypography.titleMedium.copy(fontSize = LiquidTypography.bodyMedium.fontSize),
                color = contentColor,
            )
        }
    }
}

@Composable
fun LiquidGlassIconButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    size: Dp = 44.dp,
    active: Boolean = false,
    icon: @Composable () -> Unit,
) {
    val palette = LiquidThemeDefaults.colors
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (pressed) 0.92f else 1f,
        animationSpec = spring(stiffness = Spring.StiffnessMedium),
        label = "liquidIconScale",
    )

    LiquidGlassSurface(
        material = if (active) GlassMaterial.THICK else GlassMaterial.THIN,
        shape = CircleShape,
        modifier = modifier
            .size(size)
            .graphicsLayer {
                scaleX = scale
                scaleY = scale
            }
            .clip(CircleShape)
            .clickable(
                interactionSource = interactionSource,
                indication = null,
                onClick = onClick,
            ),
    ) {
        Box(
            modifier = Modifier
                .size(size)
                .background(if (active) palette.accentSoft else Color.Transparent),
            contentAlignment = Alignment.Center,
        ) {
            CompositionLocalProvider(
                LocalContentColor provides if (active) palette.accent else palette.onSurfacePrimary,
            ) {
                icon()
            }
        }
    }
}
