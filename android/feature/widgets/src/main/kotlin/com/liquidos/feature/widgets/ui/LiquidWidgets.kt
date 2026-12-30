package com.liquidos.feature.widgets.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CalendarToday
import androidx.compose.material.icons.rounded.Cloud
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.liquidos.designsystem.components.LiquidGlassSurface
import com.liquidos.designsystem.tokens.GlassMaterial
import com.liquidos.designsystem.tokens.LiquidTypography
import com.liquidos.feature.widgets.model.LumenWidgetType
import com.liquidos.feature.widgets.model.SmartStackUiState
import com.liquidos.theme.LiquidThemeDefaults

/**
 * Interactive iOS/HarmonyOS-inspired Smart Stack card rendered in Liquid Glass.
 */
@Composable
fun SmartStackWidget(
    uiState: SmartStackUiState,
    onCycleNext: () -> Unit,
    onToggleFocus: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val palette = LiquidThemeDefaults.colors

    LiquidGlassSurface(
        material = GlassMaterial.THIN,
        cornerRadiusOverride = 26.dp,
        modifier = modifier
            .fillMaxWidth()
            .height(112.dp)
            .clickable { onCycleNext() },
    ) {
        Row(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 18.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Box(modifier = Modifier.weight(1f)) {
                AnimatedContent(
                    targetState = uiState.activeWidget,
                    label = "smartStackContent",
                ) { widget ->
                    when (widget) {
                        LumenWidgetType.WEATHER -> {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Cloud,
                                    contentDescription = null,
                                    tint = palette.accent,
                                    modifier = Modifier.size(30.dp),
                                )
                                Column {
                                    Text("21° Clear", fontSize = 22.sp, fontWeight = FontWeight.SemiBold, color = palette.onSurfacePrimary)
                                    Text("H:24° · L:15° · Mild breeze", style = LiquidTypography.labelMedium, color = palette.onSurfaceTertiary)
                                }
                            }
                        }

                        LumenWidgetType.BATTERY -> {
                            Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                                BatteryRing("Phone", uiState.batteryPhonePercent, Color(0xFF34C759))
                                BatteryRing("Watch", uiState.batteryWatchPercent, Color(0xFF32ADE6))
                                BatteryRing("Buds", uiState.batteryBudsPercent, Color(0xFF007AFF))
                            }
                        }

                        LumenWidgetType.CALENDAR -> {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.CalendarToday,
                                    contentDescription = null,
                                    tint = Color(0xFFFF3B30),
                                    modifier = Modifier.size(22.dp),
                                )
                                Column {
                                    Text("10:00 AM · Design Sync", style = LiquidTypography.titleMedium, color = palette.onSurfacePrimary)
                                    Text("2:30 PM · Prototype Review", style = LiquidTypography.labelMedium, color = palette.onSurfaceTertiary)
                                }
                            }
                        }

                        LumenWidgetType.FOCUS -> {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween,
                            ) {
                                Column {
                                    Text("Deep Focus", style = LiquidTypography.titleMedium, color = palette.onSurfacePrimary)
                                    Text("${uiState.focusMinutesRemaining} min remaining", style = LiquidTypography.labelMedium, color = palette.onSurfaceTertiary)
                                }
                                Box(
                                    modifier = Modifier
                                        .size(38.dp)
                                        .clip(CircleShape)
                                        .background(palette.accent)
                                        .clickable { onToggleFocus() },
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Icon(
                                        imageVector = if (uiState.isFocusRunning) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                                        contentDescription = "Toggle focus",
                                        tint = Color.White,
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // Vertical Smart Stack indicator dots
            Column(
                verticalArrangement = Arrangement.spacedBy(5.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.padding(start = 10.dp),
            ) {
                uiState.widgets.forEachIndexed { idx, _ ->
                    Box(
                        modifier = Modifier
                            .size(if (idx == uiState.activeIndex) 6.dp else 4.dp)
                            .clip(CircleShape)
                            .background(
                                if (idx == uiState.activeIndex) palette.onSurfacePrimary
                                else palette.onSurfaceTertiary.copy(alpha = 0.4f),
                            ),
                    )
                }
            }
        }
    }
}

@Composable
private fun BatteryRing(
    label: String,
    percent: Int,
    color: Color,
) {
    val palette = LiquidThemeDefaults.colors
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Box(contentAlignment = Alignment.Center, modifier = Modifier.size(44.dp)) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                drawCircle(color = color.copy(alpha = 0.22f), style = Stroke(width = 4.dp.toPx()))
                drawArc(
                    color = color,
                    startAngle = -90f,
                    sweepAngle = 360f * (percent / 100f),
                    useCenter = false,
                    style = Stroke(width = 4.dp.toPx(), cap = StrokeCap.Round),
                )
            }
            Text("$percent", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = palette.onSurfacePrimary)
        }
        Text(label, fontSize = 10.sp, color = palette.onSurfaceTertiary, modifier = Modifier.padding(top = 4.dp))
    }
}
