package com.luminous.settings

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import com.luminous.system.bridge.LuminousSystemBridge

/**
 * Bridges Android System Settings -> LUMINOUS OS Settings seamlessly when tapped
 * inside AOSP Settings -> System -> LUMINOUS OS.
 */
class LuminousSettingsExtensionActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val launchIntent = Intent(Intent.ACTION_MAIN).apply {
            setClassName(
                LuminousSystemBridge.PRIMARY_SHELL_PACKAGE,
                LuminousSystemBridge.PRIMARY_HOME_ACTIVITY,
            )
            putExtra(LuminousSystemBridge.EXTRA_OPEN_SECTION, "settings")
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        runCatching { startActivity(launchIntent) }
        finish()
    }
}
