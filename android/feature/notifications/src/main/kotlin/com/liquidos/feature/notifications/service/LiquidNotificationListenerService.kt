package com.liquidos.feature.notifications.service

import android.app.Notification
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import androidx.core.app.NotificationManagerCompat
import com.liquidos.feature.notifications.model.LiquidNotification
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Tier B NotificationListenerService that exposes live system notifications
 * to the LIQUID OS Notification Center once the user grants Notification Access.
 */
class LiquidNotificationListenerService : NotificationListenerService() {

    override fun onListenerConnected() {
        super.onListenerConnected()
        instance = this
        publishActiveNotifications()
    }

    override fun onListenerDisconnected() {
        instance = null
        super.onListenerDisconnected()
    }

    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        publishActiveNotifications()
    }

    override fun onNotificationRemoved(sbn: StatusBarNotification?) {
        publishActiveNotifications()
    }

    private fun publishActiveNotifications() {
        val pm = packageManager
        val mapped = runCatching { activeNotifications.orEmpty() }
            .getOrDefault(emptyArray())
            .filter { it.isOngoing.not() }
            .mapNotNull { sbn ->
                val extras = sbn.notification.extras
                val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString()?.trim()
                val text = extras.getCharSequence(Notification.EXTRA_TEXT)?.toString()?.trim()
                if (title.isNullOrEmpty() && text.isNullOrEmpty()) {
                    null
                } else {
                    val appLabel = runCatching {
                        val info = pm.getApplicationInfo(sbn.packageName, 0)
                        pm.getApplicationLabel(info).toString()
                    }.getOrDefault(sbn.packageName)

                    LiquidNotification(
                        key = sbn.key,
                        appName = appLabel,
                        packageName = sbn.packageName,
                        title = title.orEmpty(),
                        text = text.orEmpty(),
                        postedAtMillis = sbn.postTime,
                        isClearable = sbn.isClearable,
                    )
                }
            }
            .sortedByDescending { it.postedAtMillis }

        _notifications.value = mapped
    }

    companion object {
        @Volatile
        private var instance: LiquidNotificationListenerService? = null

        private val _notifications = MutableStateFlow<List<LiquidNotification>>(emptyList())
        val notifications: StateFlow<List<LiquidNotification>> = _notifications.asStateFlow()

        fun isAccessGranted(context: Context): Boolean =
            NotificationManagerCompat.getEnabledListenerPackages(context)
                .contains(context.packageName)

        fun createAccessSettingsIntent(context: Context): Intent =
            Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).apply {
                putExtra(
                    ":settings:fragment_args_key",
                    ComponentName(context, LiquidNotificationListenerService::class.java).flattenToString(),
                )
            }

        fun dismiss(key: String) {
            instance?.cancelNotification(key)
        }

        fun dismissAll() {
            instance?.cancelAllNotifications()
        }
    }
}
