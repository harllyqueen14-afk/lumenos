package com.liquidos.app

import android.content.ComponentName
import android.content.Intent
import android.os.Bundle
import android.provider.MediaStore
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.liquidos.app.system.LuminousDeviceAdminReceiver
import com.liquidos.app.system.SetupWizardActivity
import com.liquidos.app.ui.LiquidPreviewScreen
import com.liquidos.app.ui.LumenHealthSheet
import com.liquidos.app.ui.LuminousFirstTimeSetupScreen
import com.liquidos.core.LumenPreferences
import com.liquidos.core.PrivilegedOsBridge
import com.liquidos.feature.controlcenter.data.SystemControlsBridge
import com.liquidos.feature.controlcenter.model.ControlCenterUiState
import com.liquidos.feature.controlcenter.ui.ControlCenterOverlay
import com.liquidos.feature.dynamicisland.data.DynamicIslandOverlayPermission
import com.liquidos.feature.dynamicisland.model.DynamicIslandUiState
import com.liquidos.feature.dynamicisland.model.IslandActivity
import com.liquidos.feature.dynamicisland.ui.DynamicIslandCapsule
import com.liquidos.feature.launcher.ui.LauncherViewModel
import com.liquidos.feature.launcher.ui.LiquidHomeScreen
import com.liquidos.feature.lockscreen.BootWelcomeScreen
import com.liquidos.feature.lockscreen.ui.AmbientLockScreen
import com.liquidos.feature.notifications.model.NotificationCenterUiState
import com.liquidos.feature.notifications.service.LiquidNotificationListenerService
import com.liquidos.feature.notifications.ui.NotificationCenterOverlay
import com.liquidos.feature.settings.ui.LiquidSettingsScreen
import com.liquidos.feature.widgets.host.AppWidgetHostBridge
import com.liquidos.systemintegration.health.LumenSystemHealth
import com.liquidos.systemintegration.motion.LiquidMotion
import com.liquidos.systemintegration.motion.MotionPreset
import com.liquidos.systemintegration.recents.UsageStatsRecentsBridge
import com.liquidos.theme.LiquidTheme
import com.liquidos.theme.WallpaperPreset
import com.liquidos.theme.resolveLiquidPalette
import kotlinx.coroutines.delay

private enum class StartupOverlayStage {
    NONE,
    BOOT_AND_HELLO,
    FIRST_TIME_SETUP,
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val adminComponent = ComponentName(this, LuminousDeviceAdminReceiver::class.java)
        PrivilegedOsBridge.enablePrimaryShellLockTaskIfOwner(this, adminComponent)

        setContent {
            val context = LocalContext.current
            val prefs = remember { LumenPreferences(context) }
            val controlsBridge = remember { SystemControlsBridge(context) }
            val recentsBridge = remember { UsageStatsRecentsBridge(context) }
            val widgetHostBridge = remember { AppWidgetHostBridge(context) }
            val osSnapshot = remember { PrivilegedOsBridge.getHardwareSnapshot(context) }

            var motionPreset by remember {
                mutableStateOf(
                    MotionPreset.entries.find { it.name == prefs.motionPresetName }
                        ?: MotionPreset.FLUID,
                )
            }
            var reducedMotion by remember { mutableStateOf(prefs.reducedMotion) }
            var startupStage by remember {
                mutableStateOf(
                    if (prefs.onboardingComplete) StartupOverlayStage.NONE
                    else StartupOverlayStage.BOOT_AND_HELLO,
                )
            }
            var profileName by remember { mutableStateOf(prefs.displayProfileName()) }

            DisposableEffect(widgetHostBridge) {
                widgetHostBridge.startListening()
                onDispose { widgetHostBridge.stopListening() }
            }

            var darkMode by remember { mutableStateOf(prefs.darkMode) }
            var dynamicColor by remember { mutableStateOf(prefs.dynamicColor) }
            var wallpaperPreset by remember {
                mutableStateOf(
                    WallpaperPreset.entries.find { it.name == prefs.wallpaperName }
                        ?: WallpaperPreset.AURORA_LIGHT,
                )
            }
            var showDesignStudio by remember { mutableStateOf(false) }
            var showNotifications by remember { mutableStateOf(false) }
            var showControlCenter by remember { mutableStateOf(false) }
            var showSettings by remember {
                mutableStateOf(intent?.getStringExtra("com.luminous.extra.OPEN_SECTION") == "settings")
            }
            var showLockScreen by remember { mutableStateOf(false) }
            var showHealthSheet by remember { mutableStateOf(false) }

            var brightness by remember { mutableFloatStateOf(controlsBridge.readScreenBrightness()) }
            var volume by remember { mutableFloatStateOf(controlsBridge.readMediaVolume()) }
            var torchEnabled by remember { mutableStateOf(false) }
            var autoRotateEnabled by remember { mutableStateOf(true) }

            var islandExpanded by remember { mutableStateOf(false) }
            var mediaPlaying by remember { mutableStateOf(true) }
            var trackIdx by remember { mutableIntStateOf(0) }
            var timerRunning by remember { mutableStateOf(false) }
            var timerSeconds by remember { mutableIntStateOf(180) }

            val tracks = remember {
                listOf(
                    "Glacier Drift" to "Kaito Sato",
                    "Silver Rain" to "Noa Mercer",
                    "Glass Horizon" to "Sora Hale",
                )
            }

            LaunchedEffect(timerRunning, timerSeconds) {
                if (timerRunning && timerSeconds > 0) {
                    delay(1000L)
                    timerSeconds -= 1
                }
            }

            val islandActivity: IslandActivity = remember(mediaPlaying, trackIdx, timerRunning, timerSeconds) {
                if (timerRunning) {
                    IslandActivity.Timer("Focus Timer", timerSeconds, true)
                } else {
                    val (title, artist) = tracks[trackIdx % tracks.size]
                    IslandActivity.Media(title, artist, mediaPlaying)
                }
            }

            val palette = remember(darkMode, dynamicColor, wallpaperPreset) {
                resolveLiquidPalette(
                    context = context,
                    darkTheme = darkMode,
                    dynamicWallpaperColor = dynamicColor,
                    wallpaperPreset = wallpaperPreset,
                )
            }

            val launcherViewModel: LauncherViewModel = viewModel()
            val launcherState by launcherViewModel.uiState.collectAsStateWithLifecycle()
            val activeNotifications by LiquidNotificationListenerService.notifications.collectAsStateWithLifecycle()

            val homeRoleLauncher = rememberLauncherForActivityResult(
                contract = ActivityResultContracts.StartActivityForResult(),
            ) {
                launcherViewModel.refreshDefaultHomeStatus()
            }

            LiquidTheme(palette = palette) {
                Box(modifier = Modifier.fillMaxSize()) {
                    if (showDesignStudio) {
                        LiquidPreviewScreen(
                            darkMode = darkMode,
                            onToggleDarkMode = { darkMode = it },
                            dynamicColor = dynamicColor,
                            onToggleDynamicColor = { dynamicColor = it },
                            wallpaperPreset = wallpaperPreset,
                            onSelectWallpaper = { wallpaperPreset = it },
                        )
                    } else {
                        LiquidHomeScreen(
                            uiState = launcherState,
                            onLaunchApp = { launcherViewModel.launchApp(it) },
                            onToggleDockPin = { launcherViewModel.toggleDockPin(it) },
                            onSearchQueryChange = { launcherViewModel.updateSearchQuery(it) },
                            onSelectCategory = { launcherViewModel.selectCategory(it) },
                            onDrawerOpenChange = { launcherViewModel.setDrawerOpen(it) },
                            onOpenDesignPreview = { showSettings = true },
                            onRequestDefaultHome = {
                                launcherViewModel.getRequestHomeRoleIntent()?.let { intent ->
                                    homeRoleLauncher.launch(intent)
                                }
                            },
                            onOpenNotifications = {
                                showControlCenter = false
                                showSettings = false
                                showNotifications = true
                            },
                            onOpenControlCenter = {
                                showNotifications = false
                                showSettings = false
                                showControlCenter = true
                            },
                        )
                    }

                    if (!showLockScreen && startupStage == StartupOverlayStage.NONE) {
                        DynamicIslandCapsule(
                            uiState = DynamicIslandUiState(
                                activity = islandActivity,
                                isExpanded = islandExpanded,
                                overlayPermissionGranted = DynamicIslandOverlayPermission.canDrawOverlays(context),
                            ),
                            onToggleExpanded = { islandExpanded = !islandExpanded },
                            onToggleMediaPlay = { mediaPlaying = !mediaPlaying },
                            onNextTrack = { trackIdx += 1 },
                            onToggleTimer = { timerRunning = !timerRunning },
                            modifier = Modifier
                                .align(Alignment.TopCenter)
                                .safeDrawingPadding()
                                .padding(top = 6.dp),
                        )
                    }

                    AnimatedVisibility(
                        visible = showNotifications,
                        enter = LiquidMotion.topShadeEnter(motionPreset, reducedMotion),
                        exit = LiquidMotion.topShadeExit(motionPreset, reducedMotion),
                    ) {
                        NotificationCenterOverlay(
                            uiState = NotificationCenterUiState(
                                isAccessGranted = LiquidNotificationListenerService.isAccessGranted(context),
                                notifications = activeNotifications,
                            ),
                            onDismissNotification = { LiquidNotificationListenerService.dismiss(it) },
                            onClearAll = { LiquidNotificationListenerService.dismissAll() },
                            onRequestAccess = {
                                context.startActivity(
                                    LiquidNotificationListenerService.createAccessSettingsIntent(context),
                                )
                            },
                            onClose = { showNotifications = false },
                        )
                    }

                    AnimatedVisibility(
                        visible = showControlCenter,
                        enter = LiquidMotion.topShadeEnter(motionPreset, reducedMotion),
                        exit = LiquidMotion.topShadeExit(motionPreset, reducedMotion),
                    ) {
                        ControlCenterOverlay(
                            uiState = ControlCenterUiState(
                                brightness = brightness,
                                volume = volume,
                                canWriteSettings = controlsBridge.canWriteSettings(),
                                torchEnabled = torchEnabled,
                                autoRotateEnabled = autoRotateEnabled,
                                darkModeEnabled = darkMode,
                            ),
                            onBrightnessChange = {
                                if (controlsBridge.setScreenBrightness(it)) brightness = it
                            },
                            onVolumeChange = {
                                controlsBridge.setMediaVolume(it)
                                volume = it
                            },
                            onToggleTorch = {
                                val next = !torchEnabled
                                if (controlsBridge.toggleTorch(next)) torchEnabled = next
                            },
                            onToggleAutoRotate = {
                                val next = !autoRotateEnabled
                                if (controlsBridge.setAutoRotate(next)) autoRotateEnabled = next
                            },
                            onToggleDarkMode = { darkMode = !darkMode },
                            onOpenWifiPanel = { controlsBridge.openWifiPanel() },
                            onOpenBluetooth = { controlsBridge.openBluetoothSettings() },
                            onOpenSettings = {
                                showControlCenter = false
                                showSettings = true
                            },
                            onRequestWriteSettings = { controlsBridge.openWriteSettingsPermission() },
                            onClose = { showControlCenter = false },
                        )
                    }

                    AnimatedVisibility(
                        visible = showSettings,
                        enter = LiquidMotion.modalSheetEnter(motionPreset, reducedMotion),
                        exit = LiquidMotion.modalSheetExit(motionPreset, reducedMotion),
                    ) {
                        LiquidSettingsScreen(
                            darkMode = darkMode,
                            dynamicColor = dynamicColor,
                            wallpaperPreset = wallpaperPreset,
                            isDefaultHome = launcherState.isDefaultHome,
                            hasNotificationAccess = LiquidNotificationListenerService.isAccessGranted(context),
                            hasWriteSettings = controlsBridge.canWriteSettings(),
                            hasOverlayPermission = DynamicIslandOverlayPermission.canDrawOverlays(context),
                            hasUsageAccess = recentsBridge.hasUsageAccess(),
                            motionPresetLabel = motionPreset.displayName,
                            reducedMotion = reducedMotion,
                            profileName = profileName,
                            osModeLabel = osSnapshot.privilegeMode.label,
                            onToggleDarkMode = {
                                darkMode = it
                                prefs.darkMode = it
                            },
                            onToggleDynamicColor = {
                                dynamicColor = it
                                prefs.dynamicColor = it
                            },
                            onSelectWallpaper = {
                                wallpaperPreset = it
                                prefs.wallpaperName = it.name
                            },
                            onCycleMotionPreset = {
                                val nextIdx = (motionPreset.ordinal + 1) % MotionPreset.entries.size
                                val next = MotionPreset.entries[nextIdx]
                                motionPreset = next
                                prefs.motionPresetName = next.name
                            },
                            onToggleReducedMotion = {
                                reducedMotion = it
                                prefs.reducedMotion = it
                            },
                            onRequestHomeRole = {
                                launcherViewModel.getRequestHomeRoleIntent()?.let { homeRoleLauncher.launch(it) }
                            },
                            onOpenNotificationSettings = {
                                context.startActivity(LiquidNotificationListenerService.createAccessSettingsIntent(context))
                            },
                            onOpenWriteSettings = { controlsBridge.openWriteSettingsPermission() },
                            onOpenOverlaySettings = {
                                context.startActivity(DynamicIslandOverlayPermission.createOverlaySettingsIntent(context))
                            },
                            onOpenUsageAccessSettings = {
                                context.startActivity(recentsBridge.createUsageAccessIntent())
                            },
                            onOpenSystemHealth = { showHealthSheet = true },
                            onOpenSystemSettings = { controlsBridge.openSystemSettings() },
                            onReplayFirstBootSetup = {
                                prefs.resetSetupForReboot()
                                showSettings = false
                                startupStage = StartupOverlayStage.BOOT_AND_HELLO
                            },
                            onRebootDevice = {
                                if (!PrivilegedOsBridge.rebootDevice(context, adminComponent)) {
                                    controlsBridge.openSystemSettings()
                                }
                            },
                            onClose = { showSettings = false },
                        )
                    }

                    AnimatedVisibility(
                        visible = showLockScreen,
                        enter = LiquidMotion.modalSheetEnter(motionPreset, reducedMotion),
                        exit = LiquidMotion.modalSheetExit(motionPreset, reducedMotion),
                    ) {
                        AmbientLockScreen(
                            notificationCount = activeNotifications.size,
                            torchEnabled = torchEnabled,
                            onToggleTorch = {
                                val next = !torchEnabled
                                if (controlsBridge.toggleTorch(next)) torchEnabled = next
                            },
                            onOpenCamera = {
                                runCatching {
                                    context.startActivity(
                                        Intent(MediaStore.INTENT_ACTION_STILL_IMAGE_CAMERA)
                                            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                                    )
                                }
                            },
                            onUnlock = { showLockScreen = false },
                        )
                    }

                    AnimatedVisibility(
                        visible = showHealthSheet,
                        enter = LiquidMotion.modalSheetEnter(motionPreset, reducedMotion),
                        exit = LiquidMotion.modalSheetExit(motionPreset, reducedMotion),
                    ) {
                        LumenHealthSheet(
                            health = LumenSystemHealth(
                                isDefaultHome = launcherState.isDefaultHome,
                                hasNotificationAccess = LiquidNotificationListenerService.isAccessGranted(context),
                                hasWriteSettings = controlsBridge.canWriteSettings(),
                                hasOverlayPermission = DynamicIslandOverlayPermission.canDrawOverlays(context),
                                hasUsageAccess = recentsBridge.hasUsageAccess(),
                                privilegeMode = osSnapshot.privilegeMode,
                                hasWriteSecureSettings = osSnapshot.hasWriteSecureSettings,
                                isDeviceProvisioned = osSnapshot.isDeviceProvisioned,
                            ),
                            onClose = { showHealthSheet = false },
                        )
                    }

                    AnimatedVisibility(
                        visible = startupStage == StartupOverlayStage.BOOT_AND_HELLO,
                        enter = LiquidMotion.modalSheetEnter(motionPreset, reducedMotion),
                        exit = LiquidMotion.modalSheetExit(motionPreset, reducedMotion),
                    ) {
                        BootWelcomeScreen(
                            onFinished = {
                                startupStage = StartupOverlayStage.FIRST_TIME_SETUP
                            },
                        )
                    }

                    AnimatedVisibility(
                        visible = startupStage == StartupOverlayStage.FIRST_TIME_SETUP,
                        enter = LiquidMotion.modalSheetEnter(motionPreset, reducedMotion),
                        exit = LiquidMotion.modalSheetExit(motionPreset, reducedMotion),
                    ) {
                        LuminousFirstTimeSetupScreen(
                            onOpenWifiSettings = { PrivilegedOsBridge.openWifiSetup(context) },
                            onOpenMobileSettings = { PrivilegedOsBridge.openMobileNetworkSetup(context) },
                            onOpenDateTimeSettings = { PrivilegedOsBridge.openDateTimeSettings(context) },
                            onFinished = { profile ->
                                prefs.setupLanguage = profile.language
                                prefs.setupRegion = profile.region
                                prefs.setupFirstName = profile.firstName
                                prefs.setupLastName = profile.lastName
                                prefs.setupWifiNetwork = profile.wifiNetwork
                                prefs.setupSimMode = profile.simMode
                                prefs.setupAutoDateTime = profile.autoDateTime
                                prefs.setup24Hour = profile.use24Hour
                                prefs.setupAccountEmail = profile.accountEmail
                                prefs.setupIsGuest = profile.isGuest
                                prefs.onboardingComplete = true

                                profileName = prefs.displayProfileName()
                                PrivilegedOsBridge.set24HourTimeFormat(context, profile.use24Hour)
                                PrivilegedOsBridge.markDeviceProvisioned(
                                    context = context,
                                    setupWizardComponent = ComponentName(context, SetupWizardActivity::class.java),
                                )
                                startupStage = StartupOverlayStage.NONE
                            },
                        )
                    }
                }
            }
        }
    }
}
