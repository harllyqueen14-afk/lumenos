package com.liquidos.systemintegration.gestures

import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.input.pointer.pointerInput
import kotlin.math.abs

/**
 * Reusable Compose Modifier attaching LUMENOS edge-swipe and page-swipe
 * gestures powered by [SystemGestureEngine].
 */
fun Modifier.lumenSystemGestures(
    onAction: (SystemGestureAction) -> Unit,
): Modifier = composed {
    var startX by remember { mutableFloatStateOf(0f) }
    var startY by remember { mutableFloatStateOf(0f) }
    var totalDx by remember { mutableFloatStateOf(0f) }
    var totalDy by remember { mutableFloatStateOf(0f) }
    var handled by remember { mutableStateOf(false) }

    this.pointerInput(Unit) {
        detectDragGestures(
            onDragStart = { offset ->
                startX = offset.x
                startY = offset.y
                totalDx = 0f
                totalDy = 0f
                handled = false
            },
            onDrag = { change, dragAmount ->
                if (handled) return@detectDragGestures
                totalDx += dragAmount.x
                totalDy += dragAmount.y

                val width = size.width.toFloat().coerceAtLeast(1f)
                val height = size.height.toFloat().coerceAtLeast(1f)

                val action = if (abs(totalDy) >= abs(totalDx)) {
                    SystemGestureEngine.classifyVerticalSwipe(
                        startXFraction = startX / width,
                        startYFraction = startY / height,
                        deltaYPx = totalDy,
                    )
                } else {
                    SystemGestureEngine.classifyHorizontalSwipe(deltaXPx = totalDx)
                }

                if (action != SystemGestureAction.NONE) {
                    handled = true
                    change.consume()
                    onAction(action)
                }
            },
        )
    }
}
