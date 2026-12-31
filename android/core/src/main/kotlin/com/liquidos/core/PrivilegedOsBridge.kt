package com.liquidos.core

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.net.wifi.WifiManager
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import java.util.Locale

enum class OsPrivilegeMode(val label: String, val description: String) {
    AOSP_PRIVILEGED_SYSTEM(
        label = "Primary System OS (/system/priv-app)",
        description = "Installed on system partition with platform privileges.",
    ),
    DEVICE_OWNER_KIOSK(
        label = "Device Owner Shell (Managed Primary Phone)",
        description = "Provisioned on clean phone via DPM Device Owner.",
    ),
    STANDARD_USER_SHELL(
        label = "User-Space Shell (Launcher Mode)",
        description = "Running as an ordinary user-installed Android application.",
    ),
}

data class SystemHardwareSnapshot(
    val privilegeMode: OsPrivilegeMode,
    val deviceModel: String,
    val manufacturer: String,
    val androidVersion: String,
    val apiLevel: Int,
    val isSystemPartitionApp: Boolean,
    val isPrivilegedApp: Boolean,
    val isDeviceProvisioned: Boolean,
    val hasWriteSecureSettings: Boolean,
)

/**
 * Bridges LUMINOUS OS shell to AOSP / priv-app / Device Owner system services
 * while degrading gracefully when side-loaded as a standard APK.
 */
object PrivilegedOsBridge {

    fun detectPrivilegeMode(context: Context): OsPrivilegeMode {
        val appInfo = context.applicationInfo
        val isSystem = (appInfo.flags and ApplicationInfo.FLAG_SYSTEM) != 0
        val isUpdatedSystem = (appInfo.flags and ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) != 0
        if (isSystem || isUpdatedSystem) {
            return OsPrivilegeMode.AOSP_PRIVILEGED_SYSTEM
        }

        val dpm = context.getSystemService(Context.DEVICE_POLICY_SERVICE) as? DevicePolicyManager
        if (dpm != null && dpm.isDeviceOwnerApp(context.packageName)) {
            return OsPrivilegeMode.DEVICE_OWNER_KIOSK
        }

        return OsPrivilegeMode.STANDARD_USER_SHELL
    }

    fun hasWriteSecureSettings(context: Context): Boolean {
        return context.checkSelfPermission(Manifest.permission.WRITE_SECURE_SETTINGS) ==
            PackageManager.PERMISSION_GRANTED
    }

    fun isDeviceProvisioned(context: Context): Boolean {
        val provisioned = runCatching {
            Settings.Global.getInt(context.contentResolver, Settings.Global.DEVICE_PROVISIONED, 0)
        }.getOrDefault(0)
        val userSetup = runCatching {
            Settings.Secure.getInt(context.contentResolver, "user_setup_complete", 0)
        }.getOrDefault(0)
        return provisioned == 1 && userSetup == 1
    }

    /**
     * Finalizes Android AOSP Setup Wizard state when running with WRITE_SECURE_SETTINGS
     * in /system/priv-app so the OS exits first-boot provisioning cleanly.
     */
    fun markDeviceProvisioned(
        context: Context,
        setupWizardComponent: ComponentName? = null,
    ): Boolean {
        var updated = false
        if (hasWriteSecureSettings(context)) {
            runCatching {
                Settings.Global.putInt(context.contentResolver, Settings.Global.DEVICE_PROVISIONED, 1)
                Settings.Secure.putInt(context.contentResolver, "user_setup_complete", 1)
                updated = true
            }
        }
        if (setupWizardComponent != null && detectPrivilegeMode(context) == OsPrivilegeMode.AOSP_PRIVILEGED_SYSTEM) {
            runCatching {
                context.packageManager.setComponentEnabledSetting(
                    setupWizardComponent,
                    PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                    PackageManager.DONT_KILL_APP,
                )
            }
        }
        return updated
    }

    /**
     * Sets system 12/24-hour clock format when WRITE_SETTINGS or priv-app privilege is held.
     */
    fun set24HourTimeFormat(context: Context, use24Hour: Boolean): Boolean {
        if (!Settings.System.canWrite(context) && !hasWriteSecureSettings(context)) {
            return false
        }
        return runCatching {
            Settings.System.putString(
                context.contentResolver,
                Settings.System.TIME_12_24,
                if (use24Hour) "24" else "12",
            )
            true
        }.getOrDefault(false)
    }

    /**
     * Maps setup language choice to a Locale for localized formatting inside LUMINOUS.
     */
    fun resolveLocaleForLanguage(languageName: String): Locale = when (languageName) {
        "Français" -> Locale.FRENCH
        "العربية" -> Locale("ar")
        "Español" -> Locale("es")
        "Deutsch" -> Locale.GERMAN
        "日本語" -> Locale.JAPANESE
        "한국어" -> Locale.KOREAN
        else -> Locale.ENGLISH
    }

    fun openWifiSetup(context: Context) {
        val intent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            Intent(Settings.Panel.ACTION_WIFI)
        } else {
            Intent(Settings.ACTION_WIFI_SETTINGS)
        }.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        runCatching { context.startActivity(intent) }
    }

    fun openMobileNetworkSetup(context: Context) {
        val intent = Intent(Settings.ACTION_NETWORK_OPERATOR_SETTINGS)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        val fallback = Intent(Settings.ACTION_WIRELESS_SETTINGS)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        runCatching { context.startActivity(intent) }
            .onFailure { runCatching { context.startActivity(fallback) } }
    }

    fun openDateTimeSettings(context: Context) {
        val intent = Intent(Settings.ACTION_DATE_SETTINGS)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        runCatching { context.startActivity(intent) }
    }

    @Suppress("DEPRECATION")
    fun setWifiEnabledIfAllowed(context: Context, enabled: Boolean): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q ||
            detectPrivilegeMode(context) == OsPrivilegeMode.AOSP_PRIVILEGED_SYSTEM
        ) {
            val wifiManager = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as? WifiManager
            return runCatching { wifiManager?.setWifiEnabled(enabled) ?: false }.getOrDefault(false)
        }
        return false
    }

    @SuppressLint("MissingPermission")
    fun lockScreenNow(context: Context): Boolean {
        val dpm = context.getSystemService(Context.DEVICE_POLICY_SERVICE) as? DevicePolicyManager
        if (dpm != null && dpm.isDeviceOwnerApp(context.packageName)) {
            return runCatching {
                dpm.lockNow()
                true
            }.getOrDefault(false)
        }
        return false
    }

    /**
     * Reboots device via DevicePolicyManager (Device Owner) or PowerManager (priv-app REBOOT perm).
     */
    @SuppressLint("MissingPermission")
    fun rebootDevice(context: Context, adminComponent: ComponentName?, reason: String? = null): Boolean {
        val dpm = context.getSystemService(Context.DEVICE_POLICY_SERVICE) as? DevicePolicyManager
        if (dpm != null && adminComponent != null && dpm.isDeviceOwnerApp(context.packageName)) {
            return runCatching {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                    dpm.reboot(adminComponent)
                    true
                } else {
                    false
                }
            }.getOrDefault(false)
        }
        if (context.checkSelfPermission("android.permission.REBOOT") == PackageManager.PERMISSION_GRANTED) {
            val powerManager = context.getSystemService(Context.POWER_SERVICE) as? PowerManager
            return runCatching {
                powerManager?.reboot(reason)
                true
            }.getOrDefault(false)
        }
        return false
    }

    /**
     * Enters lock-task (pinned primary OS shell) when Device Owner is active.
     */
    fun enablePrimaryShellLockTaskIfOwner(activity: Activity, adminComponent: ComponentName): Boolean {
        val dpm = activity.getSystemService(Context.DEVICE_POLICY_SERVICE) as? DevicePolicyManager ?: return false
        if (!dpm.isDeviceOwnerApp(activity.packageName)) return false
        return runCatching {
            dpm.setLockTaskPackages(adminComponent, arrayOf(activity.packageName))
            true
        }.getOrDefault(false)
    }

    fun getHardwareSnapshot(context: Context): SystemHardwareSnapshot {
        val appInfo = context.applicationInfo
        val isSystem = (appInfo.flags and ApplicationInfo.FLAG_SYSTEM) != 0
        val isPrivFlag = runCatching {
            val field = ApplicationInfo::class.java.getField("privateFlags")
            val privateFlags = field.getInt(appInfo)
            (privateFlags and (1 shl 3)) != 0 // ApplicationInfo.PRIVATE_FLAG_PRIVILEGED
        }.getOrDefault(false)

        return SystemHardwareSnapshot(
            privilegeMode = detectPrivilegeMode(context),
            deviceModel = Build.MODEL,
            manufacturer = Build.MANUFACTURER,
            androidVersion = Build.VERSION.RELEASE,
            apiLevel = Build.VERSION.SDK_INT,
            isSystemPartitionApp = isSystem,
            isPrivilegedApp = isPrivFlag,
            isDeviceProvisioned = isDeviceProvisioned(context),
            hasWriteSecureSettings = hasWriteSecureSettings(context),
        )
    }
}
