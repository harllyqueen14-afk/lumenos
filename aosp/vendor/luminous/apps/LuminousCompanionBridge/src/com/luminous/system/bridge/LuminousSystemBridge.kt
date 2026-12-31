package com.luminous.system.bridge

import android.content.Context
import android.provider.Settings

/**
 * Stable system contract shared across AOSP privileged LUMINOUS modules
 * (LuminousSystemShell, LuminousSettingsProvider, and SystemUI extensions).
 */
object LuminousSystemBridge {
    const val PRIMARY_SHELL_PACKAGE = "com.liquidos.os"
    const val PRIMARY_HOME_ACTIVITY = "com.liquidos.app.MainActivity"
    const val SETUP_WIZARD_ACTIVITY = "com.liquidos.app.system.SetupWizardActivity"
    const val EXTRA_OPEN_SECTION = "com.luminous.extra.OPEN_SECTION"

    fun isDeviceProvisioned(context: Context): Boolean {
        val provisioned = runCatching {
            Settings.Global.getInt(context.contentResolver, Settings.Global.DEVICE_PROVISIONED, 0)
        }.getOrDefault(0)
        val userSetup = runCatching {
            Settings.Secure.getInt(context.contentResolver, "user_setup_complete", 0)
        }.getOrDefault(0)
        return provisioned == 1 && userSetup == 1
    }
}
