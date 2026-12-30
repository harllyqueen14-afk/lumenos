package com.liquidos.feature.notifications.ui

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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DeleteSweep
import androidx.compose.material.icons.rounded.NotificationsActive
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.liquidos.designsystem.components.LiquidButtonVariant
import com.liquidos.designsystem.components.LiquidGlassButton
import com.liquidos.designsystem.components.LiquidGlassPanel
import com.liquidos.designsystem.components.LiquidGlassSurface
import com.liquidos.designsystem.tokens.GlassMaterial
import com.liquidos.designsystem.tokens.LiquidSpacing
import com.liquidos.designsystem.tokens.LiquidTypography
import com.liquidos.feature.notifications.model.LiquidNotification
import com.liquidos.feature.notifications.model.NotificationCenterUiState
import com.liquidos.theme.LiquidThemeDefaults
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter

@Composable
fun NotificationCenterOverlay(
    uiState: NotificationCenterUiState,
    onDismissNotification: (String) -> Unit,
    onClearAll: () -> Unit,
    onRequestAccess: () -> Unit,
    onClose: () -> Unit,
) {
    val palette = LiquidThemeDefaults.colors

    LiquidGlassSurface(
        material = GlassMaterial.THICK,
        cornerRadiusOverride = 0.dp,
        opacityScale = 1.12f,
        modifier = Modifier.fillMaxSize(),
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .safeDrawingPadding()
                .padding(LiquidSpacing.Md),
            verticalArrangement = Arrangement.spacedBy(LiquidSpacing.Md),
        ) {
            // Header
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column {
                    Text(
                        text = "Notifications",
                        style = LiquidTypography.titleLarge,
                        color = palette.onSurfacePrimary,
                    )
                    Text(
                        text = if (uiState.isAccessGranted) {
                            "${uiState.notifications.size} active"
                        } else {
                            "Tier B · Notification Access required"
                        },
                        style = LiquidTypography.labelMedium,
                        color = palette.onSurfaceTertiary,
                    )
                }

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (uiState.isAccessGranted && uiState.notifications.isNotEmpty()) {
                        LiquidGlassSurface(
                            material = GlassMaterial.THIN,
                            cornerRadiusOverride = 99.dp,
                            modifier = Modifier
                                .size(40.dp)
                                .clickable { onClearAll() },
                        ) {
                            Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                                Icon(
                                    imageVector = Icons.Rounded.DeleteSweep,
                                    contentDescription = "Clear all notifications",
                                    tint = palette.onSurfacePrimary,
                                    modifier = Modifier.size(18.dp),
                                )
                            }
                        }
                    }

                    LiquidGlassSurface(
                        material = GlassMaterial.THIN,
                        cornerRadiusOverride = 99.dp,
                        modifier = Modifier
                            .size(40.dp)
                            .clickable { onClose() },
                    ) {
                        Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                            Icon(
                                imageVector = Icons.Rounded.Close,
                                contentDescription = "Close Notification Center",
                                tint = palette.onSurfacePrimary,
                                modifier = Modifier.size(18.dp),
                            )
                        }
                    }
                }
            }

            // Tier B Permission Prompt vs Active Notification Stack
            if (!uiState.isAccessGranted) {
                LiquidGlassPanel(
                    title = "Enable Notification Access",
                    subtitle = "Special permission · Standard non-root Android API",
                    material = GlassMaterial.REGULAR,
                ) {
                    Text(
                        text = "LUMENOS reads live notifications through Android's NotificationListenerService only after you approve access in system settings.",
                        style = LiquidTypography.bodyMedium,
                        color = palette.onSurfaceSecondary,
                    )
                    LiquidGlassButton(
                        text = "Open Notification Settings",
                        variant = LiquidButtonVariant.PRIMARY,
                        onClick = onRequestAccess,
                        leadingIcon = {
                            Icon(
                                imageVector = Icons.Rounded.NotificationsActive,
                                contentDescription = null,
                                modifier = Modifier.size(18.dp),
                            )
                        },
                    )
                }
            } else if (uiState.notifications.isEmpty()) {
                LiquidGlassPanel(
                    material = GlassMaterial.THIN,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text(
                        text = "No new notifications",
                        style = LiquidTypography.titleMedium,
                        color = palette.onSurfacePrimary,
                    )
                    Text(
                        text = "You're all caught up.",
                        style = LiquidTypography.bodyMedium,
                        color = palette.onSurfaceTertiary,
                    )
                }
            } else {
                LazyColumn(
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier.weight(1f),
                ) {
                    items(items = uiState.notifications, key = { it.key }) { item ->
                        NotificationCard(
                            notification = item,
                            onDismiss = { onDismissNotification(item.key) },
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun NotificationCard(
    notification: LiquidNotification,
    onDismiss: () -> Unit,
) {
    val palette = LiquidThemeDefaults.colors
    val timeLabel = Instant.ofEpochMilli(notification.postedAtMillis)
        .atZone(ZoneId.systemDefault())
        .toLocalTime()
        .format(DateTimeFormatter.ofPattern("HH:mm"))

    LiquidGlassSurface(
        material = GlassMaterial.REGULAR,
        cornerRadiusOverride = 24.dp,
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = "${notification.appName} · $timeLabel",
                    style = LiquidTypography.labelMedium,
                    color = palette.onSurfaceTertiary,
                )
                if (notification.isClearable) {
                    Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = "Dismiss notification",
                        tint = palette.onSurfaceTertiary,
                        modifier = Modifier
                            .size(16.dp)
                            .clickable { onDismiss() },
                    )
                }
            }
            if (notification.title.isNotEmpty()) {
                Text(
                    text = notification.title,
                    style = LiquidTypography.titleMedium,
                    color = palette.onSurfacePrimary,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            if (notification.text.isNotEmpty()) {
                Text(
                    text = notification.text,
                    style = LiquidTypography.bodyMedium,
                    color = palette.onSurfaceSecondary,
                    maxLines = 3,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
    }
}
