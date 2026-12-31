package com.android.systemui.luminous

import android.graphics.Rect
import android.service.notification.StatusBarNotification
import android.view.DisplayCutout

sealed interface SystemIslandState {
    data object Hidden : SystemIslandState
    data class MediaPlaying(val title: String, val artist: String, val packageName: String) : SystemIslandState
    data class OngoingCall(val caller: String, val elapsedLabel: String) : SystemIslandState
    data class HeadsUpAlert(val appName: String, val message: String, val key: String) : SystemIslandState
}

/**
 * Native Android 15 SystemUI Dynamic Island controller anchored directly inside
 * the StatusBar window around DisplayCutout bounds.
 */
class LuminousIslandStatusBarController {

    private var currentState: SystemIslandState = SystemIslandState.Hidden

    fun computeAnchorBounds(cutout: DisplayCutout?, statusBarWidthPx: Int): Rect {
        val center = statusBarWidthPx / 2
        val cutoutRect = cutout?.boundingRectTop
        return if (cutoutRect != null && !cutoutRect.isEmpty) {
            Rect(
                (cutoutRect.left - 44).coerceAtLeast(16),
                cutoutRect.top,
                (cutoutRect.right + 44).coerceAtMost(statusBarWidthPx - 16),
                cutoutRect.bottom.coerceAtLeast(84),
            )
        } else {
            Rect(center - 130, 12, center + 130, 84)
        }
    }

    fun onNotificationPosted(sbn: StatusBarNotification, appLabel: String): SystemIslandState {
        val extras = sbn.notification.extras
        val title = extras.getCharSequence(android.app.Notification.EXTRA_TITLE)?.toString().orEmpty()
        val text = extras.getCharSequence(android.app.Notification.EXTRA_TEXT)?.toString().orEmpty()

        currentState = when {
            sbn.notification.category == android.app.Notification.CATEGORY_CALL -> {
                SystemIslandState.OngoingCall(
                    caller = title.ifBlank { appLabel },
                    elapsedLabel = "Live",
                )
            }
            sbn.notification.category == android.app.Notification.CATEGORY_TRANSPORT -> {
                SystemIslandState.MediaPlaying(
                    title = title.ifBlank { "Now Playing" },
                    artist = text.ifBlank { appLabel },
                    packageName = sbn.packageName,
                )
            }
            title.isNotBlank() || text.isNotBlank() -> {
                SystemIslandState.HeadsUpAlert(
                    appName = appLabel,
                    message = if (title.isNotBlank()) "$title — $text".trimEnd(' ', '—') else text,
                    key = sbn.key,
                )
            }
            else -> currentState
        }
        return currentState
    }

    fun dismiss() {
        currentState = SystemIslandState.Hidden
    }

    fun state(): SystemIslandState = currentState
}
