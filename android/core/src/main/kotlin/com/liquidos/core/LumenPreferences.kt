package com.liquidos.core

import android.content.Context
import android.content.SharedPreferences

/**
 * Persistent user & first-time OS setup preferences for LUMINOUS.
 * Stores theme, wallpaper, motion feel, first-boot completion, and local/account profile.
 */
class LumenPreferences(context: Context) {

    private val prefs: SharedPreferences =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    var darkMode: Boolean
        get() = prefs.getBoolean(KEY_DARK_MODE, false)
        set(value) = prefs.edit().putBoolean(KEY_DARK_MODE, value).apply()

    var dynamicColor: Boolean
        get() = prefs.getBoolean(KEY_DYNAMIC_COLOR, true)
        set(value) = prefs.edit().putBoolean(KEY_DYNAMIC_COLOR, value).apply()

    var wallpaperName: String
        get() = prefs.getString(KEY_WALLPAPER, DEFAULT_WALLPAPER) ?: DEFAULT_WALLPAPER
        set(value) = prefs.edit().putString(KEY_WALLPAPER, value).apply()

    var motionPresetName: String
        get() = prefs.getString(KEY_MOTION_PRESET, DEFAULT_MOTION) ?: DEFAULT_MOTION
        set(value) = prefs.edit().putString(KEY_MOTION_PRESET, value).apply()

    var reducedMotion: Boolean
        get() = prefs.getBoolean(KEY_REDUCED_MOTION, false)
        set(value) = prefs.edit().putBoolean(KEY_REDUCED_MOTION, value).apply()

    var onboardingComplete: Boolean
        get() = prefs.getBoolean(KEY_ONBOARDING_COMPLETE, false)
        set(value) = prefs.edit().putBoolean(KEY_ONBOARDING_COMPLETE, value).apply()

    var setupLanguage: String
        get() = prefs.getString(KEY_SETUP_LANGUAGE, "English") ?: "English"
        set(value) = prefs.edit().putString(KEY_SETUP_LANGUAGE, value).apply()

    var setupRegion: String
        get() = prefs.getString(KEY_SETUP_REGION, "United States") ?: "United States"
        set(value) = prefs.edit().putString(KEY_SETUP_REGION, value).apply()

    var setupFirstName: String
        get() = prefs.getString(KEY_SETUP_FIRST_NAME, "") ?: ""
        set(value) = prefs.edit().putString(KEY_SETUP_FIRST_NAME, value).apply()

    var setupLastName: String
        get() = prefs.getString(KEY_SETUP_LAST_NAME, "") ?: ""
        set(value) = prefs.edit().putString(KEY_SETUP_LAST_NAME, value).apply()

    var setupWifiNetwork: String?
        get() = prefs.getString(KEY_SETUP_WIFI, null)
        set(value) = prefs.edit().putString(KEY_SETUP_WIFI, value).apply()

    var setupSimMode: String
        get() = prefs.getString(KEY_SETUP_SIM_MODE, "esim") ?: "esim"
        set(value) = prefs.edit().putString(KEY_SETUP_SIM_MODE, value).apply()

    var setupAutoDateTime: Boolean
        get() = prefs.getBoolean(KEY_SETUP_AUTO_DATETIME, true)
        set(value) = prefs.edit().putBoolean(KEY_SETUP_AUTO_DATETIME, value).apply()

    var setup24Hour: Boolean
        get() = prefs.getBoolean(KEY_SETUP_24_HOUR, true)
        set(value) = prefs.edit().putBoolean(KEY_SETUP_24_HOUR, value).apply()

    var setupAccountEmail: String
        get() = prefs.getString(KEY_SETUP_ACCOUNT_EMAIL, "") ?: ""
        set(value) = prefs.edit().putString(KEY_SETUP_ACCOUNT_EMAIL, value).apply()

    var setupIsGuest: Boolean
        get() = prefs.getBoolean(KEY_SETUP_IS_GUEST, true)
        set(value) = prefs.edit().putBoolean(KEY_SETUP_IS_GUEST, value).apply()

    fun displayProfileName(): String {
        val fullName = "$setupFirstName $setupLastName".trim()
        return when {
            fullName.isNotEmpty() -> fullName
            !setupIsGuest && setupAccountEmail.isNotEmpty() -> setupAccountEmail
            else -> "Guest Profile"
        }
    }

    fun resetSetupForReboot() {
        prefs.edit()
            .putBoolean(KEY_ONBOARDING_COMPLETE, false)
            .apply()
    }

    companion object {
        private const val PREFS_NAME = "lumenos_preferences"
        private const val KEY_DARK_MODE = "dark_mode"
        private const val KEY_DYNAMIC_COLOR = "dynamic_color"
        private const val KEY_WALLPAPER = "wallpaper_name"
        private const val KEY_MOTION_PRESET = "motion_preset"
        private const val KEY_REDUCED_MOTION = "reduced_motion"
        private const val KEY_ONBOARDING_COMPLETE = "onboarding_complete"
        private const val KEY_SETUP_LANGUAGE = "setup_language"
        private const val KEY_SETUP_REGION = "setup_region"
        private const val KEY_SETUP_FIRST_NAME = "setup_first_name"
        private const val KEY_SETUP_LAST_NAME = "setup_last_name"
        private const val KEY_SETUP_WIFI = "setup_wifi"
        private const val KEY_SETUP_SIM_MODE = "setup_sim_mode"
        private const val KEY_SETUP_AUTO_DATETIME = "setup_auto_datetime"
        private const val KEY_SETUP_24_HOUR = "setup_24_hour"
        private const val KEY_SETUP_ACCOUNT_EMAIL = "setup_account_email"
        private const val KEY_SETUP_IS_GUEST = "setup_is_guest"
        private const val DEFAULT_WALLPAPER = "AURORA_LIGHT"
        private const val DEFAULT_MOTION = "FLUID"
    }
}
