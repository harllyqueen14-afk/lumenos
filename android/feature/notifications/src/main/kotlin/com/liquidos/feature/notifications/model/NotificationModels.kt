package com.liquidos.feature.notifications.model

import androidx.compose.runtime.Immutable

/**
 * UI model mirroring an active Android StatusBarNotification entry.
 */
@Immutable
data class LiquidNotification(
    val key: String,
    val appName: String,
    val packageName: String,
    val title: String,
    val text: String,
    val postedAtMillis: Long,
    val isClearable: Boolean = true,
)

@Immutable
data class NotificationCenterUiState(
    val isAccessGranted: Boolean = false,
    val notifications: List<LiquidNotification> = emptyList(),
)
