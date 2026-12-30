package com.liquidos.feature.controlcenter.model

import androidx.compose.runtime.Immutable

@Immutable
data class ControlCenterUiState(
    val brightness: Float = 0.72f,
    val volume: Float = 0.56f,
    val canWriteSettings: Boolean = false,
    val torchEnabled: Boolean = false,
    val autoRotateEnabled: Boolean = true,
    val focusEnabled: Boolean = false,
    val darkModeEnabled: Boolean = false,
    val isPlayingMedia: Boolean = false,
    val mediaTitle: String = "No active playback",
    val mediaArtist: String = "Tap to open player",
)
