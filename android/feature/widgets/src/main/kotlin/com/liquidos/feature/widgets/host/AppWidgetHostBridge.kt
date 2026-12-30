package com.liquidos.feature.widgets.host

import android.appwidget.AppWidgetHost
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProviderInfo
import android.content.Context

/**
 * Tier A Android AppWidgetHost bridge allowing the LUMENOS launcher to bind
 * and render standard third-party Android home screen widgets safely.
 */
class AppWidgetHostBridge(
    private val context: Context,
    hostId: Int = LUMENOS_WIDGET_HOST_ID,
) {
    val appWidgetManager: AppWidgetManager = AppWidgetManager.getInstance(context)
    val appWidgetHost: AppWidgetHost = AppWidgetHost(context, hostId)

    fun startListening() {
        runCatching { appWidgetHost.startListening() }
    }

    fun stopListening() {
        runCatching { appWidgetHost.stopListening() }
    }

    fun allocateWidgetId(): Int = appWidgetHost.allocateAppWidgetId()

    fun deleteWidgetId(appWidgetId: Int) {
        appWidgetHost.deleteAppWidgetId(appWidgetId)
    }

    fun getInstalledWidgetProviders(): List<AppWidgetProviderInfo> =
        appWidgetManager.installedProviders.sortedBy {
            it.loadLabel(context.packageManager).lowercase()
        }

    companion object {
        const val LUMENOS_WIDGET_HOST_ID = 0x4C554D45 // "LUME"
    }
}
