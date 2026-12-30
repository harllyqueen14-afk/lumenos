package com.liquidos.designsystem.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.liquidos.designsystem.tokens.LiquidShapes
import com.liquidos.designsystem.tokens.LiquidTypography
import com.liquidos.theme.LiquidThemeDefaults

@Composable
fun LiquidGlassToggle(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
) {
    val palette = LiquidThemeDefaults.colors
    val trackColor by animateColorAsState(
        targetValue = if (checked) palette.accent else palette.surfaceThin,
        label = "liquidToggleTrack",
    )
    val thumbOffset by animateDpAsState(
        targetValue = if (checked) 22.dp else 2.dp,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "liquidToggleThumb",
    )

    Box(
        modifier = modifier
            .width(48.dp)
            .height(28.dp)
            .clip(LiquidShapes.Pill)
            .background(trackColor)
            .border(1.dp, palette.rimLightTopLeft.copy(alpha = 0.55f), LiquidShapes.Pill)
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
            ) { onCheckedChange(!checked) },
        contentAlignment = Alignment.CenterStart,
    ) {
        Box(
            modifier = Modifier
                .offset(x = thumbOffset)
                .size(24.dp)
                .shadow(4.dp, CircleShape, ambientColor = palette.shadowAmbient)
                .clip(CircleShape)
                .background(Color.White.copy(alpha = 0.96f)),
        )
    }
}

@Composable
fun LiquidGlassSlider(
    value: Float,
    onValueChange: (Float) -> Unit,
    modifier: Modifier = Modifier,
    valueRange: ClosedFloatingPointRange<Float> = 0f..1f,
) {
    val palette = LiquidThemeDefaults.colors
    Slider(
        value = value,
        onValueChange = onValueChange,
        valueRange = valueRange,
        modifier = modifier,
        colors = SliderDefaults.colors(
            thumbColor = Color.White,
            activeTrackColor = palette.accent,
            inactiveTrackColor = palette.hairlineDivider,
        ),
    )
}

@Composable
fun <T> LiquidGlassSegmentedControl(
    options: List<T>,
    selected: T,
    onSelect: (T) -> Unit,
    labelFor: (T) -> String,
    modifier: Modifier = Modifier,
) {
    val palette = LiquidThemeDefaults.colors
    Row(
        modifier = modifier
            .clip(LiquidShapes.Button)
            .background(palette.surfaceThin)
            .border(1.dp, palette.rimLightTopLeft.copy(alpha = 0.5f), LiquidShapes.Button)
            .padding(4.dp),
    ) {
        options.forEach { option ->
            val isSelected = option == selected
            Box(
                modifier = Modifier
                    .weight(1f)
                    .clip(LiquidShapes.CardSmall)
                    .background(
                        if (isSelected) palette.surfaceThick else Color.Transparent,
                    )
                    .clickable { onSelect(option) }
                    .padding(vertical = 8.dp, horizontal = 10.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = labelFor(option),
                    style = LiquidTypography.labelMedium,
                    color = if (isSelected) palette.onSurfacePrimary else palette.onSurfaceTertiary,
                )
            }
        }
    }
}
