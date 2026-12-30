package com.liquidos.feature.launcher.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.liquidos.feature.launcher.data.InstalledAppsRepository
import com.liquidos.feature.launcher.model.AppCategory
import com.liquidos.feature.launcher.model.InstalledApp
import com.liquidos.feature.launcher.model.LauncherUiState
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

/**
 * MVVM ViewModel managing the LIQUID OS Home Screen, App Drawer, Dock pins, and Search.
 */
class LauncherViewModel(application: Application) : AndroidViewModel(application) {

    private val repository = InstalledAppsRepository(application.applicationContext)
    private val pinnedIds = linkedSetOf<String>()

    private val _uiState = MutableStateFlow(LauncherUiState())
    val uiState: StateFlow<LauncherUiState> = _uiState.asStateFlow()

    init {
        refreshApps()
        viewModelScope.launch {
            repository.observePackageChanges().collect {
                refreshApps()
            }
        }
    }

    fun refreshApps() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, errorMessage = null) }
            runCatching { repository.loadInstalledApps() }
                .onSuccess { apps ->
                    if (pinnedIds.isEmpty()) {
                        apps.take(4).forEach { pinnedIds.add(it.id) }
                    }
                    val mapped = apps.map { it.copy(isPinnedToDock = pinnedIds.contains(it.id)) }
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            installedApps = mapped,
                            dockApps = mapped.filter { app -> app.isPinnedToDock }.take(4),
                            homeGridApps = mapped.filterNot { app -> app.isPinnedToDock },
                            isDefaultHome = repository.isDefaultHomeApp(),
                        )
                    }
                }
                .onFailure { error ->
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            errorMessage = error.localizedMessage ?: "Unable to load installed applications",
                        )
                    }
                }
        }
    }

    fun updateSearchQuery(query: String) {
        _uiState.update { it.copy(searchQuery = query) }
    }

    fun selectCategory(category: AppCategory?) {
        _uiState.update { it.copy(selectedCategory = category) }
    }

    fun setDrawerOpen(open: Boolean) {
        _uiState.update {
            it.copy(
                isDrawerOpen = open,
                searchQuery = if (!open) "" else it.searchQuery,
            )
        }
    }

    fun setActivePage(page: Int) {
        _uiState.update { it.copy(activePage = page.coerceAtLeast(0)) }
    }

    fun toggleDockPin(app: InstalledApp) {
        if (pinnedIds.contains(app.id)) {
            pinnedIds.remove(app.id)
        } else if (pinnedIds.size < 4) {
            pinnedIds.add(app.id)
        } else {
            return
        }
        _uiState.update { state ->
            val updated = state.installedApps.map {
                it.copy(isPinnedToDock = pinnedIds.contains(it.id))
            }
            state.copy(
                installedApps = updated,
                dockApps = updated.filter { it.isPinnedToDock }.take(4),
                homeGridApps = updated.filterNot { it.isPinnedToDock },
            )
        }
    }

    fun launchApp(app: InstalledApp): Boolean = repository.launchApp(app)

    fun refreshDefaultHomeStatus() {
        _uiState.update { it.copy(isDefaultHome = repository.isDefaultHomeApp()) }
    }

    fun getRequestHomeRoleIntent() = repository.createRequestHomeRoleIntent()
}
