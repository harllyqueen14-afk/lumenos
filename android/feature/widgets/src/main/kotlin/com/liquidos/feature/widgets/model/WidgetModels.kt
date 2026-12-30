package com.liquidos.feature.widgets.model

import androidx.compose.runtime.Immutable

enum class LumenWidgetType(val displayName: String) {
    WEATHER("Weather"),
    BATTERY("Batteries"),
    CALENDAR("Agenda"),
    FOCUS("Focus"),
}

@Immutable
data class SmartStackUiState(
    val widgets: List<LumenWidgetType> = LumenWidgetType.entries,
    val activeIndex: Int = 0,
    val batteryPhonePercent: Int = 86,
    val batteryWatchPercent: Int = 72,
    val batteryBudsPercent: Int = 94,
    val focusMinutesRemaining: Int = 25,
    val isFocusRunning: Boolean = false,
) {
    val activeWidget: LumenWidgetType
        get() = widgets.getOrElse(activeIndex) { LumenWidgetType.WEATHER }
}

@Immutable
data class AppFolder(
    val id: String,
    val title: String,
    val appIds: List<String>,
)
