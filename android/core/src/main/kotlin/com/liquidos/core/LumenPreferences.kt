package com.liquidos.core

import android.content.Context
import android.content.SharedPreferences

/**
 * Lightweight, dependency-free persistence for LUMENOS user preferences
 * (theme, wallpaper, motion profile, reduced motion, and onboarding completion).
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

    companion object {
        private const val PREFS_NAME = "lumenos_preferences"
        private const val KEY_DARK_MODE = "dark_mode"
        private const val KEY_DYNAMIC_COLOR = "dynamic_color"
        private const val KEY_WALLPAPER = "wallpaper_name"
        private const val KEY_MOTION_PRESET = "motion_preset"
        private const val KEY_REDUCED_MOTION = "reduced_motion"
        private const val KEY_ONBOARDING_COMPLETE = "onboarding_complete"
        private const val DEFAULT_WALLPAPER = "AURORA_LIGHT"
        private const val DEFAULT_MOTION = "FLUID"
    }
}
