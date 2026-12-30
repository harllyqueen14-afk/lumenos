package com.liquidos.feature.dynamicisland.model

import androidx.compose.runtime.Immutable

/**
 * Live activity payloads rendered inside the LIQUID OS Dynamic Island capsule.
 */
sealed interface IslandActivity {
    data object Idle : IslandActivity

    @Immutable
    data class Media(
        val title: String,
        val artist: String,
        val isPlaying: Boolean,
    ) : IslandActivity

    @Immutable
    data class Timer(
        val label: String,
        val remainingSeconds: Int,
        val isRunning: Boolean,
    ) : IslandActivity

    @Immutable
    data class Alert(
        val appName: String,
        val title: String,
        val message: String,
    ) : IslandActivity
}

@Immutable
data class DynamicIslandUiState(
    val activity: IslandActivity = IslandActivity.Idle,
    val isExpanded: Boolean = false,
    val overlayPermissionGranted: Boolean = false,
)
