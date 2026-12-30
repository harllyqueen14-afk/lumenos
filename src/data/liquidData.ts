export type ThemeMode = 'light' | 'dark';

export type WallpaperId = 'aurora' | 'obsidian' | 'botanical';

export interface WallpaperPreset {
  id: WallpaperId;
  name: string;
  shortLabel: string;
  imageUrl: string;
  recommendedMode: ThemeMode;
  accentLight: string;
  accentDark: string;
  accentRgbLight: string;
  accentRgbDark: string;
  surfaceTintLight: string;
  surfaceTintDark: string;
  fallbackGradient: string;
  description: string;
}

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  {
    id: 'aurora',
    name: 'Aurora Glass',
    shortLabel: 'Aurora',
    imageUrl: '/src/assets/images/wallpaper_aurora_light_1798645327602.jpg',
    recommendedMode: 'light',
    accentLight: '#0A6ED1',
    accentDark: '#64AEFF',
    accentRgbLight: '10, 110, 209',
    accentRgbDark: '100, 174, 255',
    surfaceTintLight: '248, 251, 255',
    surfaceTintDark: '18, 26, 40',
    fallbackGradient: 'linear-gradient(145deg, #e8f1fa 0%, #bfd9f0 48%, #f4f7fb 100%)',
    description: 'Sunlit pearlescent silk with glacier blue optical refraction.',
  },
  {
    id: 'obsidian',
    name: 'Obsidian Smoked',
    shortLabel: 'Obsidian',
    imageUrl: '/src/assets/images/wallpaper_obsidian_dark_1798645327384.jpg',
    recommendedMode: 'dark',
    accentLight: '#1E3A5F',
    accentDark: '#7BB6FF',
    accentRgbLight: '30, 58, 95',
    accentRgbDark: '123, 182, 255',
    surfaceTintLight: '242, 246, 251',
    surfaceTintDark: '14, 20, 31',
    fallbackGradient: 'linear-gradient(145deg, #0b111c 0%, #1d293b 52%, #080c14 100%)',
    description: 'Smoked slate glass planes with quiet titanium specular edges.',
  },
  {
    id: 'botanical',
    name: 'Botanical Mist',
    shortLabel: 'Botanical',
    imageUrl: '/src/assets/images/wallpaper_botanical_dynamic_1798645327506.jpg',
    recommendedMode: 'light',
    accentLight: '#1F7A65',
    accentDark: '#6EE7B7',
    accentRgbLight: '31, 122, 101',
    accentRgbDark: '110, 231, 183',
    surfaceTintLight: '246, 251, 248',
    surfaceTintDark: '15, 29, 26',
    fallbackGradient: 'linear-gradient(145deg, #e8f3ee 0%, #bed8cc 50%, #f5f8f5 100%)',
    description: 'Frosted seafoam glass and warm ivory mist for dynamic accent extraction.',
  },
];

export interface GlassConfig {
  mode: ThemeMode;
  wallpaperId: WallpaperId;
  blurPx: number;
  surfaceOpacity: number;
  rimIntensity: number;
  cornerRadius: number;
}

export interface FeasibilityEntry {
  feature: string;
  module: string;
  tier: 'Tier A' | 'Tier B' | 'Tier C';
  tierLabel: string;
  apiBasis: string;
  nonRootPath: string;
  milestone: string;
}

export const FEASIBILITY_MATRIX: FeasibilityEntry[] = [
  {
    feature: 'Liquid Glass Design System',
    module: ':designsystem',
    tier: 'Tier A',
    tierLabel: 'Standard App API',
    apiBasis: 'Compose UI + RenderEffect blur (API 31+) with frosted fallback (API 26–30)',
    nonRootPath: 'Implemented directly in standard app layer.',
    milestone: 'Milestone 1',
  },
  {
    feature: 'Dynamic Theme & Palette Engine',
    module: ':theme',
    tier: 'Tier A',
    tierLabel: 'Standard App API',
    apiBasis: 'WallpaperColors / dynamicLightColorScheme (API 31+)',
    nonRootPath: 'Light, Dark, and preset accents work on API 26+.',
    milestone: 'Milestone 1',
  },
  {
    feature: 'Home Screen & Launcher',
    module: ':feature:launcher',
    tier: 'Tier A',
    tierLabel: 'Standard App API',
    apiBasis: 'CATEGORY_HOME default launcher role + LauncherApps',
    nonRootPath: 'User chooses LUMENOS as default Home app.',
    milestone: 'Milestone 2',
  },
  {
    feature: 'Widgets System',
    module: ':feature:widgets',
    tier: 'Tier A',
    tierLabel: 'Standard App API',
    apiBasis: 'AppWidgetHost inside custom launcher',
    nonRootPath: 'Supported on standard devices with bind-widget prompt.',
    milestone: 'Milestone 6',
  },
  {
    feature: 'Notification Center',
    module: ':feature:notifications',
    tier: 'Tier B',
    tierLabel: 'Special Permission',
    apiBasis: 'NotificationListenerService',
    nonRootPath: 'User enables Notification Access in Android Settings.',
    milestone: 'Milestone 3',
  },
  {
    feature: 'Control Center',
    module: ':feature:controlcenter',
    tier: 'Tier B',
    tierLabel: 'Special Permission',
    apiBasis: 'AccessibilityService + WRITE_SETTINGS + system intents',
    nonRootPath: 'Swipe-down glass panel; restricted toggles open native Settings panels.',
    milestone: 'Milestone 3',
  },
  {
    feature: 'Dynamic Island',
    module: ':feature:dynamicisland',
    tier: 'Tier B',
    tierLabel: 'Special Permission',
    apiBasis: 'SYSTEM_ALERT_WINDOW + NotificationListenerService',
    nonRootPath: 'Optional floating overlay; always active inside launcher without overlay.',
    milestone: 'Milestone 4',
  },
  {
    feature: 'App Switcher & Recents',
    module: ':feature:recents',
    tier: 'Tier C',
    tierLabel: 'Privileged / AOSP Only',
    apiBasis: 'System Overview/Recents requires privileged launcher signature',
    nonRootPath: 'Recent apps drawer inside launcher using UsageStatsManager.',
    milestone: 'Milestone 7',
  },
  {
    feature: 'System Status Bar Replacement',
    module: ':systemintegration',
    tier: 'Tier C',
    tierLabel: 'Privileged / AOSP Only',
    apiBasis: 'Protected SystemUI window owned by Android OS',
    nonRootPath: 'Edge-to-edge custom glass chrome inside LUMENOS activities only.',
    milestone: 'Milestone 5',
  },
  {
    feature: 'Secure Keyguard Lock Screen',
    module: ':feature:lockscreen',
    tier: 'Tier C',
    tierLabel: 'Privileged / AOSP Only',
    apiBasis: 'Biometric/PIN Keyguard cannot be replaced without custom ROM',
    nonRootPath: 'Optional ambient glass companion screen above non-secure wake.',
    milestone: 'Milestone 5',
  },
];

export interface ModuleNode {
  id: string;
  name: string;
  status: 'Implemented' | 'Planned';
  milestone: string;
  dependsOn: string[];
  responsibility: string;
}

export const MODULE_GRAPH: ModuleNode[] = [
  {
    id: 'app',
    name: ':app',
    status: 'Implemented',
    milestone: 'Milestone 1',
    dependsOn: [':core', ':theme', ':designsystem'],
    responsibility: 'Edge-to-edge entry point, MainActivity, and Milestone 1 visual preview screen.',
  },
  {
    id: 'designsystem',
    name: ':designsystem',
    status: 'Implemented',
    milestone: 'Milestone 1',
    dependsOn: [':core', ':theme'],
    responsibility: 'GlassMaterial tokens, typography, shapes, LiquidGlassSurface, panels, buttons, and controls.',
  },
  {
    id: 'theme',
    name: ':theme',
    status: 'Implemented',
    milestone: 'Milestone 1',
    dependsOn: [':core'],
    responsibility: 'Light Aurora, Dark Obsidian, and Android 12+ dynamic wallpaper color resolution.',
  },
  {
    id: 'core',
    name: ':core',
    status: 'Implemented',
    milestone: 'Milestone 1',
    dependsOn: [],
    responsibility: 'CapabilityTier boundaries and runtime API-level checks (RenderEffect, dynamic color, AGSL).',
  },
  {
    id: 'launcher',
    name: ':feature:launcher',
    status: 'Implemented',
    milestone: 'Milestone 2',
    dependsOn: [':designsystem', ':theme', ':core'],
    responsibility: 'CATEGORY_HOME default launcher, PackageManager discovery, app grid, floating dock, search, and App Library.',
  },
  {
    id: 'notifications',
    name: ':feature:notifications',
    status: 'Implemented',
    milestone: 'Milestone 3',
    dependsOn: [':designsystem', ':core'],
    responsibility: 'Grouped translucent notification stack backed by NotificationListenerService.',
  },
  {
    id: 'controlcenter',
    name: ':feature:controlcenter',
    status: 'Implemented',
    milestone: 'Milestone 3',
    dependsOn: [':designsystem', ':core'],
    responsibility: 'Quick toggles, brightness and media glass cards with Tier B permission prompts.',
  },
  {
    id: 'dynamicisland',
    name: ':feature:dynamicisland',
    status: 'Implemented',
    milestone: 'Milestone 4',
    dependsOn: [':designsystem', ':core'],
    responsibility: 'Spring-animated capsule for media, timers, and active alerts.',
  },
  {
    id: 'settings',
    name: ':feature:settings',
    status: 'Implemented',
    milestone: 'Milestone 5',
    dependsOn: [':designsystem', ':theme', ':core'],
    responsibility: 'Theme, wallpaper, role, and Tier B permission management.',
  },
  {
    id: 'lockscreen',
    name: ':feature:lockscreen',
    status: 'Implemented',
    milestone: 'Milestone 5',
    dependsOn: [':designsystem', ':theme', ':core'],
    responsibility: 'Crystal-transparent iOS-style lock screen companion with inline widgets.',
  },
  {
    id: 'widgets',
    name: ':feature:widgets',
    status: 'Implemented',
    milestone: 'Milestone 6',
    dependsOn: [':designsystem', ':theme', ':core'],
    responsibility: 'Smart Stack widgets, AppWidgetHost bridge, and translucent glass app folders.',
  },
  {
    id: 'systemintegration',
    name: ':systemintegration',
    status: 'Implemented',
    milestone: 'Milestone 7',
    dependsOn: [':core'],
    responsibility: 'LiquidMotion spring profiles, UsageStatsManager recents bridge, gesture classifier, and capability health snapshot.',
  },
];

export interface SourceFileEntry {
  path: string;
  module: string;
  language: 'kotlin' | 'toml' | 'xml';
  summary: string;
  code: string;
}

export const ANDROID_SOURCE_FILES: SourceFileEntry[] = [
  {
    path: 'android/settings.gradle.kts',
    module: 'Root',
    language: 'kotlin',
    summary: 'Declares active Milestone 1 modules and planned future feature modules.',
    code: `rootProject.name = "LumenOS"

// Milestone 1 — Active Foundation Modules
include(":app")
include(":core")
include(":theme")
include(":designsystem")

// Future Milestones (planned — excluded until approved):
// include(":feature:lockscreen")     // Milestone 2/5
// include(":feature:launcher")       // Milestone 2
// include(":feature:notifications")  // Milestone 3
// include(":feature:controlcenter")  // Milestone 3
// include(":feature:dynamicisland")  // Milestone 4
// include(":feature:settings")       // Milestone 5
// include(":systemintegration")      // Tier B / C bridges`,
  },
  {
    path: 'android/gradle/libs.versions.toml',
    module: 'Root',
    language: 'toml',
    summary: 'Central version catalog pinning AGP 8.7.3, Kotlin 2.0.21, and Compose BOM 2024.12.01.',
    code: `[versions]
agp = "8.7.3"
kotlin = "2.0.21"
coreKtx = "1.15.0"
lifecycleRuntimeKtx = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.12.01"
coroutines = "1.9.0"

[libraries]
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-compose-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-compose-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-compose-animation = { group = "androidx.compose.animation", name = "animation" }
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }`,
  },
  {
    path: 'android/core/src/main/kotlin/com/liquidos/core/PlatformCapabilities.kt',
    module: ':core',
    language: 'kotlin',
    summary: 'Runtime detection of API 31+ RenderEffect blur, dynamic colors, and AGSL shaders.',
    code: `package com.liquidos.core

import android.os.Build

object PlatformCapabilities {

    /** True on Android 12 (API 31)+ where hardware RenderEffect blur is supported. */
    val supportsRenderEffectBlur: Boolean
        get() = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S

    /** True on Android 12 (API 31)+ where WallpaperColors tokens are native. */
    val supportsDynamicColor: Boolean
        get() = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S

    /** True on Android 13 (API 33)+ where RuntimeShader (AGSL) is available. */
    val supportsRuntimeShaders: Boolean
        get() = Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
}`,
  },
  {
    path: 'android/theme/src/main/kotlin/com/liquidos/theme/LiquidPalette.kt',
    module: ':theme',
    language: 'kotlin',
    summary: 'Immutable semantic color contracts for Light Aurora, Dark Obsidian, and Botanical accents.',
    code: `@Immutable
data class LiquidColorPalette(
    val isDark: Boolean,
    val background: Color,
    val surfaceUltraThin: Color,
    val surfaceThin: Color,
    val surfaceRegular: Color,
    val surfaceThick: Color,
    val rimLightTopLeft: Color,
    val rimLightBottomRight: Color,
    val shadowAmbient: Color,
    val onSurfacePrimary: Color,
    val onSurfaceSecondary: Color,
    val accent: Color,
    val accentSoft: Color,
    val onAccent: Color,
)

enum class WallpaperPreset(val displayName: String) {
    AURORA_LIGHT("Aurora Glass"),
    OBSIDIAN_DARK("Obsidian Smoked"),
    BOTANICAL_MIST("Botanical Mist"),
}`,
  },
  {
    path: 'android/designsystem/src/main/kotlin/com/liquidos/designsystem/tokens/LiquidGlassTokens.kt',
    module: ':designsystem',
    language: 'kotlin',
    summary: 'Optical elevation tiers, continuous corner shapes, spacing, and typography tokens.',
    code: `enum class GlassMaterial(
    val blurRadius: Dp,
    val elevation: Dp,
    val borderWidth: Dp,
) {
    ULTRA_THIN(blurRadius = 14.dp, elevation = 4.dp, borderWidth = 0.75.dp),
    THIN(blurRadius = 20.dp, elevation = 8.dp, borderWidth = 1.dp),
    REGULAR(blurRadius = 28.dp, elevation = 14.dp, borderWidth = 1.dp),
    THICK(blurRadius = 36.dp, elevation = 20.dp, borderWidth = 1.25.dp),
}

object LiquidShapes {
    val CardSmall = RoundedCornerShape(18.dp)
    val CardMedium = RoundedCornerShape(24.dp)
    val CardLarge = RoundedCornerShape(30.dp)
    val Button = RoundedCornerShape(16.dp)
    val Pill = RoundedCornerShape(50)
}`,
  },
  {
    path: 'android/designsystem/src/main/kotlin/com/liquidos/designsystem/components/LiquidGlassSurface.kt',
    module: ':designsystem',
    language: 'kotlin',
    summary: 'Core frosted surface composable with specular rim gradient and RenderEffect blur helper.',
    code: `@Composable
fun LiquidGlassSurface(
    modifier: Modifier = Modifier,
    material: GlassMaterial = GlassMaterial.REGULAR,
    shape: Shape = LiquidShapes.CardMedium,
    opacityScale: Float = 1f,
    rimIntensity: Float = 1f,
    content: @Composable BoxScope.() -> Unit,
) {
    val palette = LiquidThemeDefaults.colors
    val rimBrush = Brush.linearGradient(
        colors = listOf(
            palette.rimLightTopLeft.copy(alpha = palette.rimLightTopLeft.alpha * rimIntensity),
            palette.rimLightBottomRight.copy(alpha = palette.rimLightBottomRight.alpha * rimIntensity),
        ),
    )

    Box(
        modifier = modifier
            .shadow(elevation = material.elevation, shape = shape, ambientColor = palette.shadowAmbient)
            .clip(shape)
            .background(Brush.verticalGradient(listOf(topTint, bottomTint)))
            .border(width = material.borderWidth, brush = rimBrush, shape = shape),
        content = content,
    )
}`,
  },
  {
    path: 'android/designsystem/src/main/kotlin/com/liquidos/designsystem/components/LiquidGlassButton.kt',
    module: ':designsystem',
    language: 'kotlin',
    summary: 'Spring-animated Primary, Secondary, and Subtle Liquid Glass buttons.',
    code: `val scale by animateFloatAsState(
    targetValue = if (pressed) 0.96f else 1f,
    animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
    label = "liquidButtonScale",
)

Row(
    modifier = modifier
        .graphicsLayer { scaleX = scale; scaleY = scale }
        .defaultMinSize(minHeight = 44.dp)
        .clip(LiquidShapes.Button)
        .background(containerBrush)
        .border(width = 1.dp, color = borderColor, shape = LiquidShapes.Button)
        .clickable(interactionSource = interactionSource, indication = null, onClick = onClick),
    verticalAlignment = Alignment.CenterVertically,
) { /* content */ }`,
  },
  {
    path: 'android/app/src/main/kotlin/com/liquidos/app/MainActivity.kt',
    module: ':app',
    language: 'kotlin',
    summary: 'Edge-to-edge host activity launching LiquidHomeScreen with ROLE_HOME selector and Studio toggle.',
    code: `class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            val launcherViewModel: LauncherViewModel = viewModel()
            val launcherState by launcherViewModel.uiState.collectAsStateWithLifecycle()

            LiquidTheme(palette = palette) {
                LiquidHomeScreen(
                    uiState = launcherState,
                    onLaunchApp = { launcherViewModel.launchApp(it) },
                    onToggleDockPin = { launcherViewModel.toggleDockPin(it) },
                    onSearchQueryChange = { launcherViewModel.updateSearchQuery(it) },
                    onSelectCategory = { launcherViewModel.selectCategory(it) },
                    onDrawerOpenChange = { launcherViewModel.setDrawerOpen(it) },
                    onOpenDesignPreview = { showDesignStudio = true },
                    onRequestDefaultHome = { /* launches ROLE_HOME dialog */ },
                )
            }
        }
    }
}`,
  },
  {
    path: 'android/app/src/main/AndroidManifest.xml',
    module: ':app',
    language: 'xml',
    summary: 'Configures CATEGORY_HOME, DEFAULT, singleTask flags, and API 30+ <queries> visibility.',
    code: `<queries>
    <intent>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
    </intent>
</queries>

<activity
    android:name=".MainActivity"
    android:exported="true"
    android:launchMode="singleTask"
    android:clearTaskOnLaunch="true"
    android:stateNotNeeded="true"
    android:excludeFromRecents="true">
    <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.HOME" />
        <category android:name="android.intent.category.DEFAULT" />
    </intent-filter>
</activity>`,
  },
  {
    path: 'android/feature/launcher/src/main/kotlin/com/liquidos/feature/launcher/data/InstalledAppsRepository.kt',
    module: ':feature:launcher',
    language: 'kotlin',
    summary: 'Queries real launchable apps via PackageManager and listens for install/remove broadcasts.',
    code: `suspend fun loadInstalledApps(): List<InstalledApp> = withContext(Dispatchers.IO) {
    val launcherIntent = Intent(Intent.ACTION_MAIN).apply {
        addCategory(Intent.CATEGORY_LAUNCHER)
    }
    val resolved = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        packageManager.queryIntentActivities(launcherIntent, PackageManager.ResolveInfoFlags.of(0L))
    } else {
        @Suppress("DEPRECATION")
        packageManager.queryIntentActivities(launcherIntent, 0)
    }
    resolved
        .filter { it.activityInfo.packageName != context.packageName }
        .map { info -> InstalledApp(/* label, pkg, activity, icon, category */) }
        .sortedBy { it.label.lowercase() }
}`,
  },
  {
    path: 'android/feature/launcher/src/main/kotlin/com/liquidos/feature/launcher/ui/LiquidHomeScreen.kt',
    module: ':feature:launcher',
    language: 'kotlin',
    summary: 'Liquid Glass Home Screen with clock header, 4-column icon grid, floating dock, search pill, and App Library.',
    code: `@Composable
fun LiquidHomeScreen(
    uiState: LauncherUiState,
    onLaunchApp: (InstalledApp) -> Unit,
    onToggleDockPin: (InstalledApp) -> Unit,
    onSearchQueryChange: (String) -> Unit,
    onSelectCategory: (AppCategory?) -> Unit,
    onDrawerOpenChange: (Boolean) -> Unit,
    onOpenDesignPreview: () -> Unit,
    onRequestDefaultHome: () -> Unit,
    onOpenNotifications: () -> Unit = {},
    onOpenControlCenter: () -> Unit = {},
) {
    // Ambient clock, Alerts / Controls / Home triggers
    // 4-column installed app grid (LazyVerticalGrid)
    // Floating frosted glass Search pill
    // Thick Liquid Glass dock + App Library drawer trigger
}`,
  },
  {
    path: 'android/feature/notifications/src/main/kotlin/com/liquidos/feature/notifications/service/LiquidNotificationListenerService.kt',
    module: ':feature:notifications',
    language: 'kotlin',
    summary: 'Tier B NotificationListenerService streaming live StatusBarNotification entries into StateFlow.',
    code: `class LiquidNotificationListenerService : NotificationListenerService() {
    override fun onListenerConnected() {
        super.onListenerConnected()
        instance = this
        publishActiveNotifications()
    }
    override fun onNotificationPosted(sbn: StatusBarNotification?) = publishActiveNotifications()
    override fun onNotificationRemoved(sbn: StatusBarNotification?) = publishActiveNotifications()

    companion object {
        val notifications: StateFlow<List<LiquidNotification>> = _notifications.asStateFlow()
        fun isAccessGranted(context: Context): Boolean =
            NotificationManagerCompat.getEnabledListenerPackages(context).contains(context.packageName)
        fun dismiss(key: String) { instance?.cancelNotification(key) }
        fun dismissAll() { instance?.cancelAllNotifications() }
    }
}`,
  },
  {
    path: 'android/feature/controlcenter/src/main/kotlin/com/liquidos/feature/controlcenter/data/SystemControlsBridge.kt',
    module: ':feature:controlcenter',
    language: 'kotlin',
    summary: 'Real non-root AudioManager, CameraManager torch, WRITE_SETTINGS brightness, and Settings.Panel intents.',
    code: `class SystemControlsBridge(private val context: Context) {
    fun canWriteSettings(): Boolean = Settings.System.canWrite(context)
    fun setMediaVolume(fraction: Float) { /* AudioManager.STREAM_MUSIC */ }
    fun setScreenBrightness(fraction: Float): Boolean { /* Settings.System.SCREEN_BRIGHTNESS */ }
    fun toggleTorch(enable: Boolean): Boolean { /* CameraManager.setTorchMode */ }
    fun openWifiPanel() { /* Settings.Panel.ACTION_INTERNET_CONNECTIVITY */ }
    fun openBluetoothSettings() { /* Settings.ACTION_BLUETOOTH_SETTINGS */ }
}`,
  },
  {
    path: 'android/feature/dynamicisland/src/main/kotlin/com/liquidos/feature/dynamicisland/ui/DynamicIslandOverlay.kt',
    module: ':feature:dynamicisland',
    language: 'kotlin',
    summary: 'Spring-animated capsule supporting Idle, Media, Timer, and Alert activities inside launcher or optional overlay.',
    code: `@Composable
fun DynamicIslandCapsule(
    uiState: DynamicIslandUiState,
    onToggleExpanded: () -> Unit,
    onToggleMediaPlay: () -> Unit,
    onNextTrack: () -> Unit,
    onToggleTimer: () -> Unit,
) {
    // animateContentSize spring morph between compact pill and expanded Liquid Glass card
    // Supports Idle, Media playback, countdown Timer, and live Alert states
}`,
  },
  {
    path: 'android/feature/widgets/src/main/kotlin/com/liquidos/feature/widgets/host/AppWidgetHostBridge.kt',
    module: ':feature:widgets',
    language: 'kotlin',
    summary: 'Tier A Android AppWidgetHost bridge for binding and listing installed third-party home screen widgets.',
    code: `class AppWidgetHostBridge(
    private val context: Context,
    hostId: Int = LUMENOS_WIDGET_HOST_ID,
) {
    val appWidgetManager: AppWidgetManager = AppWidgetManager.getInstance(context)
    val appWidgetHost: AppWidgetHost = AppWidgetHost(context, hostId)

    fun startListening() { runCatching { appWidgetHost.startListening() } }
    fun stopListening() { runCatching { appWidgetHost.stopListening() } }
    fun allocateWidgetId(): Int = appWidgetHost.allocateAppWidgetId()
    fun deleteWidgetId(appWidgetId: Int) { appWidgetHost.deleteAppWidgetId(appWidgetId) }

    fun getInstalledWidgetProviders(): List<AppWidgetProviderInfo> =
        appWidgetManager.installedProviders.sortedBy {
            it.loadLabel(context.packageManager).lowercase()
        }

    companion object {
        const val LUMENOS_WIDGET_HOST_ID = 0x4C554D45 // "LUME"
    }
}`,
  },
  {
    path: 'android/feature/widgets/src/main/kotlin/com/liquidos/feature/widgets/ui/LiquidWidgets.kt',
    module: ':feature:widgets',
    language: 'kotlin',
    summary: 'Liquid Glass Smart Stack composable cycling Weather, Battery gauges, Calendar agenda, and Deep Focus timer.',
    code: `@Composable
fun SmartStackWidget(
    uiState: SmartStackUiState,
    onCycleNext: () -> Unit,
    onToggleFocus: () -> Unit,
    modifier: Modifier = Modifier,
) {
    LiquidGlassSurface(
        material = GlassMaterial.THIN,
        cornerRadiusOverride = 26.dp,
        modifier = modifier
            .fillMaxWidth()
            .height(112.dp)
            .clickable { onCycleNext() },
    ) {
        AnimatedContent(
            targetState = uiState.activeWidget,
            label = "smartStackContent",
        ) { widget ->
            when (widget) {
                LumenWidgetType.WEATHER -> { /* 21° Clear, H:24° L:15° */ }
                LumenWidgetType.BATTERY -> { /* Phone / Watch / Buds rings */ }
                LumenWidgetType.CALENDAR -> { /* 10:00 AM Design Sync */ }
                LumenWidgetType.FOCUS -> { /* Deep Focus countdown + play/pause */ }
            }
        }
    }
}`,
  },
  {
    path: 'android/systemintegration/src/main/kotlin/com/liquidos/systemintegration/motion/LiquidMotion.kt',
    module: ':systemintegration',
    language: 'kotlin',
    summary: 'System-wide Crisp, Fluid, and Gentle spring animation presets with Reduced Motion fallback specs.',
    code: `enum class MotionPreset(
    val displayName: String,
    val dampingRatio: Float,
    val stiffness: Float,
    val durationMillis: Int,
) {
    CRISP("Crisp", 0.90f, Spring.StiffnessMedium, 200),
    FLUID("Fluid", 0.80f, Spring.StiffnessMediumLow, 320),
    GENTLE("Gentle", 0.96f, Spring.StiffnessLow, 420),
}

object LiquidMotion {
    fun topShadeEnter(preset: MotionPreset, reducedMotion: Boolean): EnterTransition =
        if (reducedMotion) fadeIn(tween(120))
        else fadeIn(tween(preset.durationMillis / 2)) +
            slideInVertically(offsetSpring(preset, false)) { -it / 3 }
}`,
  },
  {
    path: 'android/systemintegration/src/main/kotlin/com/liquidos/systemintegration/recents/UsageStatsRecentsBridge.kt',
    module: ':systemintegration',
    language: 'kotlin',
    summary: 'Tier B UsageStatsManager bridge populating the in-launcher App Switcher after user Usage Access grant.',
    code: `class UsageStatsRecentsBridge(private val context: Context) {
    fun hasUsageAccess(): Boolean {
        val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = appOps.unsafeCheckOpNoThrow(
            AppOpsManager.OPSTR_GET_USAGE_STATS,
            Process.myUid(),
            context.packageName,
        )
        return mode == AppOpsManager.MODE_ALLOWED
    }

    fun loadRecentPackages(limit: Int = 12): List<RecentUsageEntry> {
        if (!hasUsageAccess()) return emptyList()
        // Queries UsageStatsManager.INTERVAL_DAILY and sorts by lastTimeUsed
    }
}`,
  },
  {
    path: 'android/core/src/main/kotlin/com/liquidos/core/LumenPreferences.kt',
    module: ':core',
    language: 'kotlin',
    summary: 'Zero-dependency SharedPreferences store persisting theme, wallpaper, motion feel, and onboarding completion.',
    code: `class LumenPreferences(context: Context) {
    private val prefs = context.applicationContext
        .getSharedPreferences("lumenos_preferences", Context.MODE_PRIVATE)

    var darkMode: Boolean
        get() = prefs.getBoolean("dark_mode", false)
        set(value) = prefs.edit().putBoolean("dark_mode", value).apply()

    var wallpaperName: String
        get() = prefs.getString("wallpaper_name", "AURORA_LIGHT") ?: "AURORA_LIGHT"
        set(value) = prefs.edit().putString("wallpaper_name", value).apply()

    var motionPresetName: String
        get() = prefs.getString("motion_preset", "FLUID") ?: "FLUID"
        set(value) = prefs.edit().putString("motion_preset", value).apply()

    var onboardingComplete: Boolean
        get() = prefs.getBoolean("onboarding_complete", false)
        set(value) = prefs.edit().putBoolean("onboarding_complete", value).apply()
}`,
  },
  {
    path: 'android/app/src/main/kotlin/com/liquidos/app/ui/LumenSetupScreen.kt',
    module: ':app',
    language: 'kotlin',
    summary: '3-step first-run onboarding wizard for appearance, motion feel, and optional non-root permissions.',
    code: `@Composable
fun LumenSetupScreen(
    darkMode: Boolean,
    wallpaperPreset: WallpaperPreset,
    motionPreset: MotionPreset,
    isDefaultHome: Boolean,
    hasNotificationAccess: Boolean,
    hasUsageAccess: Boolean,
    onComplete: () -> Unit,
    /* ...callbacks */
) {
    // Step 0: Light/Dark & Wallpaper
    // Step 1: Motion Feel (Crisp / Fluid / Gentle)
    // Step 2: Optional ROLE_HOME, Notification Access, Usage Access
}`,
  },
  {
    path: 'android/systemintegration/src/main/kotlin/com/liquidos/systemintegration/gestures/LiquidGestureModifier.kt',
    module: ':systemintegration',
    language: 'kotlin',
    summary: 'Reusable Compose Modifier wiring live edge-pull and page-swipe drag gestures to SystemGestureEngine.',
    code: `fun Modifier.lumenSystemGestures(
    onAction: (SystemGestureAction) -> Unit,
): Modifier = composed {
    this.pointerInput(Unit) {
        detectDragGestures(
            onDragStart = { offset -> /* capture startX, startY */ },
            onDrag = { change, dragAmount ->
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
}`,
  },
  {
    path: 'android/app/src/main/kotlin/com/liquidos/app/ui/LumenHealthSheet.kt',
    module: ':app',
    language: 'kotlin',
    summary: 'Diagnostics sheet rendering real-time Tier A, B, and C capability readiness from LumenSystemHealth.',
    code: `@Composable
fun LumenHealthSheet(
    health: LumenSystemHealth,
    onClose: () -> Unit,
) {
    val items = health.toItems()
    Column(modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
        items.forEach { item ->
            LiquidGlassSurface(material = GlassMaterial.THIN) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    // CheckCircle (granted) / Warning (pending) / Info (Tier C AOSP)
                    Column {
                        Text(item.title, fontWeight = FontWeight.SemiBold)
                        Text(item.note, fontSize = 12.sp)
                    }
                }
            }
        }
    }
}`,
  },
];

export const TYPOGRAPHY_SCALE = [
  {
    name: 'Display Large',
    composeToken: 'LiquidTypography.displayLarge',
    size: '42 sp',
    weight: '600 SemiBold',
    tracking: '-1.2 sp',
    sample: '09:41',
    className: 'text-[40px] leading-[1.08] font-semibold tracking-[-0.035em] tabular-nums',
  },
  {
    name: 'Title Large',
    composeToken: 'LiquidTypography.titleLarge',
    size: '22 sp',
    weight: '600 SemiBold',
    tracking: '-0.4 sp',
    sample: 'Liquid Glass Surface System',
    className: 'text-[22px] leading-[1.25] font-semibold tracking-[-0.02em]',
  },
  {
    name: 'Title Medium',
    composeToken: 'LiquidTypography.titleMedium',
    size: '16 sp',
    weight: '600 SemiBold',
    tracking: '-0.2 sp',
    sample: 'Adaptive Optical Layering',
    className: 'text-[16px] leading-[1.35] font-semibold tracking-[-0.01em]',
  },
  {
    name: 'Body Medium',
    composeToken: 'LiquidTypography.bodyMedium',
    size: '14 sp',
    weight: '400 Regular',
    tracking: '0 sp',
    sample: 'Translucent surfaces preserve environmental context through measured blur, soft depth, and directional rim highlights.',
    className: 'text-[14px] leading-[1.55] font-normal',
  },
  {
    name: 'Label Medium',
    composeToken: 'LiquidTypography.labelMedium',
    size: '12 sp',
    weight: '500 Medium',
    tracking: '+0.1 sp',
    sample: 'API 31+ RenderEffect · Frosted fallback API 26–30',
    className: 'text-[12px] leading-[1.35] font-medium tracking-[0.01em]',
  },
];

export const GLASS_TIERS = [
  {
    id: 'ultra-thin',
    label: 'Ultra Thin',
    token: 'GlassMaterial.ULTRA_THIN',
    blurMultiplier: 0.6,
    alphaMultiplier: 0.56,
    shadow: '0 4px 16px',
    borderWidth: '0.75dp',
    usage: 'Ambient chips, subtle wallpaper overlays, quiet dividers',
  },
  {
    id: 'thin',
    label: 'Thin',
    token: 'GlassMaterial.THIN',
    blurMultiplier: 0.85,
    alphaMultiplier: 0.78,
    shadow: '0 8px 24px',
    borderWidth: '1dp',
    usage: 'Secondary controls, icon buttons, grouped lists',
  },
  {
    id: 'regular',
    label: 'Regular',
    token: 'GlassMaterial.REGULAR',
    blurMultiplier: 1.0,
    alphaMultiplier: 1.0,
    shadow: '0 14px 36px',
    borderWidth: '1dp',
    usage: 'Primary cards, panels, hero containers',
  },
  {
    id: 'thick',
    label: 'Thick',
    token: 'GlassMaterial.THICK',
    blurMultiplier: 1.25,
    alphaMultiplier: 1.24,
    shadow: '0 20px 48px',
    borderWidth: '1.25dp',
    usage: 'Focused dialogs, active floating sheets, elevated dock',
  },
] as const;
