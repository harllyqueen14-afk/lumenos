package com.liquidos.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.liquidos.core.CapabilityTier
import com.liquidos.designsystem.components.LiquidGlassSurface
import com.liquidos.designsystem.tokens.GlassMaterial
import com.liquidos.systemintegration.health.LumenSystemHealth
import com.liquidos.theme.LiquidThemeDefaults

/**
 * Diagnostics sheet rendering real-time Tier A / B / C readiness from [LumenSystemHealth].
 */
@Composable
fun LumenHealthSheet(
    health: LumenSystemHealth,
    onClose: () -> Unit,
) {
    val palette = LiquidThemeDefaults.colors
    val items = health.toItems()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(palette.background.copy(alpha = 0.92f))
            .safeDrawingPadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column {
                Text(
                    text = "System Readiness",
                    fontSize = 24.sp,
                    fontWeight = FontWeight.Bold,
                    color = palette.onSurfacePrimary,
                )
                Text(
                    text = "Non-root Android capability status",
                    fontSize = 13.sp,
                    color = palette.onSurfaceTertiary,
                )
            }
            Box(
                modifier = Modifier
                    .size(34.dp)
                    .clip(CircleShape)
                    .background(palette.onSurfaceTertiary.copy(alpha = 0.16f))
                    .clickable { onClose() },
                contentAlignment = Alignment.Center,
            ) {
                Icon(Icons.Rounded.Close, contentDescription = "Close", tint = palette.onSurfacePrimary)
            }
        }

        items.forEach { item ->
            val icon = when {
                item.tier == CapabilityTier.PRIVILEGED_SYSTEM -> Icons.Rounded.Info
                item.isReady -> Icons.Rounded.CheckCircle
                else -> Icons.Rounded.Warning
            }
            val tint = when {
                item.tier == CapabilityTier.PRIVILEGED_SYSTEM -> Color(0xFF8E8E93)
                item.isReady -> Color(0xFF34C759)
                else -> Color(0xFFFF9500)
            }

            LiquidGlassSurface(
                material = GlassMaterial.THIN,
                cornerRadiusOverride = 18.dp,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(22.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = item.title,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = palette.onSurfacePrimary,
                        )
                        Text(
                            text = item.note,
                            fontSize = 12.sp,
                            color = palette.onSurfaceTertiary,
                        )
                    }
                }
            }
        }
    }
}
