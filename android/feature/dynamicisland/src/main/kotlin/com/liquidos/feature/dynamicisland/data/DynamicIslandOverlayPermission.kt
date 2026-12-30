package com.liquidos.feature.dynamicisland.data

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.Settings

/**
 * Manages optional Tier B overlay permission (SYSTEM_ALERT_WINDOW) so the
 * Dynamic Island can appear above third-party apps when approved by the user.
 * Inside the LIQUID OS launcher itself, no special permission is required.
 */
object DynamicIslandOverlayPermission {

    fun canDrawOverlays(context: Context): Boolean = Settings.canDrawOverlays(context)

    fun createOverlaySettingsIntent(context: Context): Intent =
        Intent(
            Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
            Uri.parse("package:${context.packageName}"),
        ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
}
