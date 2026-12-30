package com.liquidos.systemintegration.gestures

/**
 * High-level gestures recognized inside the LUMENOS launcher host window.
 */
enum class SystemGestureAction {
    OPEN_NOTIFICATIONS,
    OPEN_CONTROL_CENTER,
    OPEN_APP_LIBRARY,
    OPEN_RECENTS,
    PREVIOUS_HOME_PAGE,
    NEXT_HOME_PAGE,
    NONE,
}

/**
 * Pure classifier mapping touch drag coordinates inside the launcher viewport
 * to non-root LUMENOS navigation actions.
 */
object SystemGestureEngine {

    fun classifyVerticalSwipe(
        startXFraction: Float,
        startYFraction: Float,
        deltaYPx: Float,
        isLongHold: Boolean = false,
        thresholdPx: Float = 72f,
    ): SystemGestureAction {
        if (kotlin.math.abs(deltaYPx) < thresholdPx) return SystemGestureAction.NONE

        // Top-edge downward pulls split left (Notifications) vs right (Control Center).
        if (deltaYPx > 0f && startYFraction <= 0.24f) {
            return if (startXFraction < 0.5f) {
                SystemGestureAction.OPEN_NOTIFICATIONS
            } else {
                SystemGestureAction.OPEN_CONTROL_CENTER
            }
        }

        // Bottom upward swipe opens App Library; hold opens Recent Apps.
        if (deltaYPx < 0f && startYFraction >= 0.72f) {
            return if (isLongHold) {
                SystemGestureAction.OPEN_RECENTS
            } else {
                SystemGestureAction.OPEN_APP_LIBRARY
            }
        }

        return SystemGestureAction.NONE
    }

    fun classifyHorizontalSwipe(
        deltaXPx: Float,
        thresholdPx: Float = 84f,
    ): SystemGestureAction = when {
        deltaXPx <= -thresholdPx -> SystemGestureAction.NEXT_HOME_PAGE
        deltaXPx >= thresholdPx -> SystemGestureAction.PREVIOUS_HOME_PAGE
        else -> SystemGestureAction.NONE
    }
}
