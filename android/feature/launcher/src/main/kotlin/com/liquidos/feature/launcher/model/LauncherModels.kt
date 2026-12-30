package com.liquidos.feature.launcher.model

import android.graphics.drawable.Drawable
import androidx.compose.runtime.Immutable

/**
 * Represents a real launchable application discovered via PackageManager / LauncherApps.
 */
@Immutable
data class InstalledApp(
    val id: String,
    val label: String,
    val packageName: String,
    val activityName: String,
    val icon: Drawable? = null,
    val category: AppCategory = AppCategory.UTILITY,
    val isPinnedToDock: Boolean = false,
)

enum class AppCategory(val label: String) {
    COMMUNICATION("Communication"),
    MEDIA("Media"),
    PRODUCTIVITY("Productivity"),
    UTILITY("Utilities"),
    SYSTEM("System"),
}

@Immutable
data class LauncherUiState(
    val isLoading: Boolean = true,
    val installedApps: List<InstalledApp> = emptyList(),
    val dockApps: List<InstalledApp> = emptyList(),
    val homeGridApps: List<InstalledApp> = emptyList(),
    val searchQuery: String = "",
    val isDrawerOpen: Boolean = false,
    val selectedCategory: AppCategory? = null,
    val isDefaultHome: Boolean = false,
    val activePage: Int = 0,
    val errorMessage: String? = null,
) {
    val filteredDrawerApps: List<InstalledApp>
        get() = installedApps.filter { app ->
            val matchesQuery = searchQuery.isBlank() ||
                app.label.contains(searchQuery.trim(), ignoreCase = true) ||
                app.packageName.contains(searchQuery.trim(), ignoreCase = true)
            val matchesCategory = selectedCategory == null || app.category == selectedCategory
            matchesQuery && matchesCategory
        }
}
