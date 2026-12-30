package com.liquidos.systemintegration.motion

import androidx.compose.animation.EnterTransition
import androidx.compose.animation.ExitTransition
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.Easing
import androidx.compose.animation.core.FiniteAnimationSpec
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.ui.unit.IntOffset

/**
 * User-selectable system motion profile calibrated to HarmonyOS-style
 * interruptible parallel spring physics.
 */
enum class MotionPreset(
    val displayName: String,
    val dampingRatio: Float,
    val stiffness: Float,
    val durationMillis: Int,
) {
    CRISP(
        displayName = "Crisp",
        dampingRatio = 0.88f,
        stiffness = Spring.StiffnessMedium,
        durationMillis = 240,
    ),
    FLUID(
        displayName = "Fluid",
        dampingRatio = 0.82f,
        stiffness = 340f,
        durationMillis = 380,
    ),
    GENTLE(
        displayName = "Gentle",
        dampingRatio = 0.94f,
        stiffness = Spring.StiffnessLow,
        durationMillis = 500,
    ),
}

/**
 * System-wide HarmonyOS-inspired animation contracts respecting Reduced Motion.
 */
object LiquidMotion {

    /** Silky deceleration curve matching fluid OS sheet & page glides. */
    val FluidEase: Easing = CubicBezierEasing(0.22f, 1.0f, 0.36f, 1.0f)

    /** Spring-tail curve ideal for parallel open/close & app zoom surfaces. */
    val SpringTailEase: Easing = CubicBezierEasing(0.32f, 0.72f, 0.0f, 1.0f)

    /** Gentle micro-bounce curve for icon recoil and folder expansion. */
    val IconRecoilEase: Easing = CubicBezierEasing(0.34f, 1.28f, 0.64f, 1.0f)

    /** Target scale for the receding Home Screen during foreground transitions. */
    fun backgroundScaleTarget(hasForegroundOverlay: Boolean, reducedMotion: Boolean = false): Float =
        if (!hasForegroundOverlay || reducedMotion) 1.0f else 0.92f

    fun offsetSpring(
        preset: MotionPreset = MotionPreset.FLUID,
        reducedMotion: Boolean = false,
    ): FiniteAnimationSpec<IntOffset> =
        if (reducedMotion) snap()
        else spring(dampingRatio = preset.dampingRatio, stiffness = preset.stiffness)

    fun floatSpring(
        preset: MotionPreset = MotionPreset.FLUID,
        reducedMotion: Boolean = false,
    ): FiniteAnimationSpec<Float> =
        if (reducedMotion) snap()
        else spring(dampingRatio = preset.dampingRatio, stiffness = preset.stiffness)

    fun topShadeEnter(
        preset: MotionPreset = MotionPreset.FLUID,
        reducedMotion: Boolean = false,
    ): EnterTransition =
        if (reducedMotion) fadeIn(tween(120))
        else fadeIn(tween(preset.durationMillis / 2, easing = FluidEase)) +
            slideInVertically(offsetSpring(preset, false)) { -it / 4 } +
            scaleIn(initialScale = 0.985f, animationSpec = floatSpring(preset, false))

    fun topShadeExit(
        preset: MotionPreset = MotionPreset.FLUID,
        reducedMotion: Boolean = false,
    ): ExitTransition =
        if (reducedMotion) fadeOut(tween(100))
        else fadeOut(tween(preset.durationMillis / 2, easing = FluidEase)) +
            slideOutVertically(offsetSpring(preset, false)) { -it / 4 }

    fun modalSheetEnter(
        preset: MotionPreset = MotionPreset.FLUID,
        reducedMotion: Boolean = false,
    ): EnterTransition =
        if (reducedMotion) fadeIn(tween(120))
        else fadeIn(tween(preset.durationMillis / 2, easing = FluidEase)) +
            scaleIn(
                initialScale = 0.94f,
                animationSpec = floatSpring(preset, false),
            ) +
            slideInVertically(offsetSpring(preset, false)) { it / 16 }

    fun modalSheetExit(
        preset: MotionPreset = MotionPreset.FLUID,
        reducedMotion: Boolean = false,
    ): ExitTransition =
        if (reducedMotion) fadeOut(tween(100))
        else fadeOut(tween(preset.durationMillis / 2, easing = FluidEase)) +
            scaleOut(
                targetScale = 0.96f,
                animationSpec = floatSpring(preset, false),
            )

    fun appLaunchEnter(
        preset: MotionPreset = MotionPreset.FLUID,
        reducedMotion: Boolean = false,
    ): EnterTransition =
        if (reducedMotion) fadeIn(tween(120))
        else fadeIn(tween((preset.durationMillis * 0.55f).toInt(), easing = SpringTailEase)) +
            scaleIn(
                initialScale = 0.86f,
                animationSpec = floatSpring(preset, false),
            ) +
            slideInVertically(offsetSpring(preset, false)) { it / 18 }

    fun appLaunchExit(
        preset: MotionPreset = MotionPreset.FLUID,
        reducedMotion: Boolean = false,
    ): ExitTransition =
        if (reducedMotion) fadeOut(tween(100))
        else fadeOut(tween((preset.durationMillis * 0.45f).toInt(), easing = FluidEase)) +
            scaleOut(
                targetScale = 0.90f,
                animationSpec = floatSpring(preset, false),
            )
}
