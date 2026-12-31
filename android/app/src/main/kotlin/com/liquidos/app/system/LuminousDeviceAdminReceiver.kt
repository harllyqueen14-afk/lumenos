package com.liquidos.app.system

import android.app.admin.DeviceAdminReceiver
import android.content.Context
import android.content.Intent

/**
 * Enables LUMINOUS OS to operate as Device Owner on a newly factory-reset Android phone
 * (adb shell dpm set-device-owner com.liquidos.app/.system.LuminousDeviceAdminReceiver),
 * unlocking lock-task OS shell mode, instant screen lock, reboot, and policy control.
 */
class LuminousDeviceAdminReceiver : DeviceAdminReceiver() {
    override fun onEnabled(context: Context, intent: Intent) {
        super.onEnabled(context, intent)
    }

    override fun onProfileProvisioningComplete(context: Context, intent: Intent) {
        super.onProfileProvisioningComplete(context, intent)
    }
}
