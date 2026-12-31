package com.android.systemui.luminous

import android.graphics.RenderEffect
import android.graphics.Shader
import android.os.Build
import android.provider.Settings
import android.content.Context
import android.view.animation.PathInterpolator

/**
 * Shared HarmonyOS / Apple-inspired continuous spring and Liquid Glass blur tokens
 * for Android 15 SystemUI surfaces (Notification Shade, Control Center, Keyguard, Dynamic Island).
 */
object LuminousMotionTokens {
    val CONTINUOUS_SPRING_EASE = PathInterpolator(0.22f, 1.0f, 0.36f, 1.0f)
    val SHEET_DISMISS_EASE = PathInterpolator(0.32f, 0.72f, 0f, 1.0f)

    const val SHADE_EXPAND_DURATION_MS = 380L
    const val ISLAND_MORPH_DURATION_MS = 340L
    const val CONTROL_TILE_PRESS_SCALE = 0.94f

    fun isReducedMotionEnabled(context: Context): Boolean {
        val scale = runCatching {
            Settings.Global.getFloat(
                context.contentResolver,
                Settings.Global.ANIMATOR_DURATION_SCALE,
                1.0f,
            )
        }.getOrDefault(1.0f)
        return scale == 0f
    }

    fun createLiquidGlassBlur(radiusPx: Float = 42f): RenderEffect? {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return null
        return RenderEffect.createBlurEffect(radiusPx, radiusPx, Shader.TileMode.CLAMP)
    }
}
