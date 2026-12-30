package com.liquidos.feature.launcher

import com.liquidos.feature.launcher.model.AppCategory
import com.liquidos.feature.launcher.model.InstalledApp
import com.liquidos.feature.launcher.model.LauncherUiState

/**
 * Pure Kotlin state checks verifying launcher search and category filtering logic.
 */
object LauncherUiStateChecks {

    private val sampleApps = listOf(
        InstalledApp("1", "Phone", "com.android.dialer", "Main", category = AppCategory.COMMUNICATION),
        InstalledApp("2", "Camera", "com.android.camera", "Main", category = AppCategory.MEDIA),
        InstalledApp("3", "Notes", "com.liquidos.notes", "Main", category = AppCategory.PRODUCTIVITY),
        InstalledApp("4", "Calendar", "com.android.calendar", "Main", category = AppCategory.PRODUCTIVITY),
    )

    fun verifySearchFiltersByLabelAndPackage(): Boolean {
        val state = LauncherUiState(
            isLoading = false,
            installedApps = sampleApps,
            searchQuery = "dialer",
        )
        return state.filteredDrawerApps.map { it.label } == listOf("Phone")
    }

    fun verifyCategoryFiltering(): Boolean {
        val state = LauncherUiState(
            isLoading = false,
            installedApps = sampleApps,
            selectedCategory = AppCategory.PRODUCTIVITY,
        )
        return state.filteredDrawerApps.map { it.label } == listOf("Notes", "Calendar")
    }
}
