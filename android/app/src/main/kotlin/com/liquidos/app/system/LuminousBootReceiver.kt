package com.liquidos.app.system

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.liquidos.core.LumenPreferences
import com.liquidos.core.OsPrivilegeMode
import com.liquidos.core.PrivilegedOsBridge

/**
 * Direct-boot-aware system receiver that prepares LUMINOUS OS state at device startup.
 */
class LuminousBootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        val action = intent?.action ?: return
        if (action == Intent.ACTION_LOCKED_BOOT_COMPLETED || action == Intent.ACTION_BOOT_COMPLETED) {
            val deviceContext = context.createDeviceProtectedStorageContext()
            val prefs = runCatching { LumenPreferences(deviceContext) }.getOrNull()
            if (prefs != null && !prefs.onboardingComplete &&
                PrivilegedOsBridge.detectPrivilegeMode(context) == OsPrivilegeMode.AOSP_PRIVILEGED_SYSTEM
            ) {
                val setupIntent = Intent(context, SetupWizardActivity::class.java)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
                runCatching { context.startActivity(setupIntent) }
            }
        }
    }
}
