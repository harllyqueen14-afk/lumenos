package com.liquidos.systemintegration.gestures

/**
 * Self-contained sanity checks for SystemGestureEngine behavior.
 */
object SystemGestureEngineChecks {
    fun runAll(): Boolean {
        val leftShade = SystemGestureEngine.classifyVerticalSwipe(
            startXFraction = 0.2f,
            startYFraction = 0.08f,
            deltaYPx = 120f,
        )
        val rightShade = SystemGestureEngine.classifyVerticalSwipe(
            startXFraction = 0.8f,
            startYFraction = 0.08f,
            deltaYPx = 120f,
        )
        val appLibrary = SystemGestureEngine.classifyVerticalSwipe(
            startXFraction = 0.5f,
            startYFraction = 0.9f,
            deltaYPx = -120f,
            isLongHold = false,
        )
        val recents = SystemGestureEngine.classifyVerticalSwipe(
            startXFraction = 0.5f,
            startYFraction = 0.9f,
            deltaYPx = -120f,
            isLongHold = true,
        )
        val nextPage = SystemGestureEngine.classifyHorizontalSwipe(deltaXPx = -120f)
        val prevPage = SystemGestureEngine.classifyHorizontalSwipe(deltaXPx = 120f)

        return leftShade == SystemGestureAction.OPEN_NOTIFICATIONS &&
            rightShade == SystemGestureAction.OPEN_CONTROL_CENTER &&
            appLibrary == SystemGestureAction.OPEN_APP_LIBRARY &&
            recents == SystemGestureAction.OPEN_RECENTS &&
            nextPage == SystemGestureAction.NEXT_HOME_PAGE &&
            prevPage == SystemGestureAction.PREVIOUS_HOME_PAGE
    }
}
