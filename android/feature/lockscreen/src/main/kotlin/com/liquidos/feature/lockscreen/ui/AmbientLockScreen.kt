package com.liquidos.feature.lockscreen.ui

import androidx.compose.foundation.Canvas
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CalendarToday
import androidx.compose.material.icons.rounded.CameraAlt
import androidx.compose.material.icons.rounded.Cloud
import androidx.compose.material.icons.rounded.FlashlightOn
import androidx.compose.material.icons.rounded.LockOpen
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.liquidos.designsystem.tokens.LiquidSpacing
import com.liquidos.designsystem.tokens.LiquidTypography
import com.liquidos.theme.LiquidThemeDefaults
import java.time.LocalDate
import java.time.LocalTime
import java.time.format.DateTimeFormatter

/**
 * Crystal-transparent iOS-inspired LUMENOS Lock Screen companion featuring a
 * bold tall clock, inline complication widgets (circular battery gauge, weather,
 * next event), and clear floating liquid glass action pills.
 */
@Composable
fun AmbientLockScreen(
    notificationCount: Int,
    torchEnabled: Boolean,
    onToggleTorch: () -> Unit,
    onOpenCamera: () -> Unit,
    onUnlock: () -> Unit,
) {
    val isDark = LiquidThemeDefaults.colors.isDark
    val timeText = remember { LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm")) }
    val dateText = remember { LocalDate.now().format(DateTimeFormatter.ofPattern("EEEE, MMM d")) }

    val textColor = if (isDark) Color.White else Color(0xFF0F172A)
    val subColor = textColor.copy(alpha = 0.84f)
    val textShadow = Shadow(
        color = if (isDark) Color.Black.copy(alpha = 0.42f) else Color.White.copy(alpha = 0.72f),
        offset = Offset(0f, 2f),
        blurRadius = 18f,
    )
    val clearFill = if (isDark) Color.White.copy(alpha = 0.11f) else Color.White.copy(alpha = 0.24f)
    val clearRim = if (isDark) Color.White.copy(alpha = 0.28f) else Color.White.copy(alpha = 0.68f)

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Transparent),
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .safeDrawingPadding()
                .padding(horizontal = LiquidSpacing.Lg, vertical = LiquidSpacing.Xl),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween,
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.padding(top = 28.dp),
            ) {
                Text(
                    text = dateText,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.SemiBold,
                    style = LiquidTypography.titleMedium.copy(shadow = textShadow),
                    color = subColor,
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = timeText,
                    fontSize = 90.sp,
                    lineHeight = 90.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = (-3.5).sp,
                    style = LiquidTypography.displayLarge.copy(shadow = textShadow),
                    color = textColor,
                )

                // Inline iOS-style Lock Screen complication widgets
                Row(
                    modifier = Modifier.padding(top = 14.dp),
                    horizontalArrangement = Arrangement.spacedBy(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    // Circular battery gauge widget
                    Box(contentAlignment = Alignment.Center, modifier = Modifier.size(38.dp)) {
                        Canvas(modifier = Modifier.fillMaxSize()) {
                            drawCircle(
                                color = textColor.copy(alpha = 0.22f),
                                style = Stroke(width = 3.5.dp.toPx()),
                            )
                            drawArc(
                                color = textColor,
                                startAngle = -90f,
                                sweepAngle = 360f * 0.86f,
                                useCenter = false,
                                style = Stroke(width = 3.5.dp.toPx(), cap = StrokeCap.Round),
                            )
                        }
                        Text(
                            text = "86",
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            color = textColor,
                        )
                    }

                    // Weather widget
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Cloud,
                            contentDescription = null,
                            tint = textColor,
                            modifier = Modifier.size(18.dp),
                        )
                        Column {
                            Text("21°", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = textColor)
                            Text("H:24° L:15°", fontSize = 10.sp, color = subColor)
                        }
                    }

                    // Next event widget
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.CalendarToday,
                            contentDescription = null,
                            tint = textColor,
                            modifier = Modifier.size(15.dp),
                        )
                        Column {
                            Text("10:00 AM", fontSize = 10.sp, fontWeight = FontWeight.SemiBold, color = subColor)
                            Text("Design Sync", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = textColor)
                        }
                    }
                }
            }

            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(18.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                if (notificationCount > 0) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(22.dp))
                            .background(clearFill)
                            .border(1.dp, clearRim, RoundedCornerShape(22.dp))
                            .padding(horizontal = 16.dp, vertical = 14.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column {
                            Text(
                                text = "$notificationCount Notifications",
                                style = LiquidTypography.titleMedium,
                                color = textColor,
                            )
                            Text(
                                text = "Tap Unlock to view details",
                                style = LiquidTypography.labelMedium,
                                color = subColor,
                            )
                        }
                        Text("now", fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = subColor)
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box(
                        modifier = Modifier
                            .size(50.dp)
                            .clip(CircleShape)
                            .background(if (torchEnabled) Color.White.copy(alpha = 0.94f) else clearFill)
                            .border(1.dp, if (torchEnabled) Color.White else clearRim, CircleShape)
                            .clickable { onToggleTorch() },
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.FlashlightOn,
                            contentDescription = "Toggle flashlight",
                            tint = if (torchEnabled) Color(0xFF0F172A) else textColor,
                        )
                    }

                    Row(
                        modifier = Modifier
                            .clip(CircleShape)
                            .background(clearFill)
                            .border(1.dp, clearRim, CircleShape)
                            .clickable { onUnlock() }
                            .padding(horizontal = 24.dp, vertical = 13.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.LockOpen,
                            contentDescription = null,
                            tint = textColor,
                            modifier = Modifier.size(18.dp),
                        )
                        Text(
                            text = "Unlock",
                            style = LiquidTypography.titleMedium,
                            color = textColor,
                        )
                    }

                    Box(
                        modifier = Modifier
                            .size(50.dp)
                            .clip(CircleShape)
                            .background(clearFill)
                            .border(1.dp, clearRim, CircleShape)
                            .clickable { onOpenCamera() },
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.CameraAlt,
                            contentDescription = "Open camera",
                            tint = textColor,
                        )
                    }
                }

                Box(
                    modifier = Modifier
                        .width(128.dp)
                        .height(4.dp)
                        .clip(CircleShape)
                        .background(textColor.copy(alpha = 0.55f)),
                )
            }
        }
    }
}
