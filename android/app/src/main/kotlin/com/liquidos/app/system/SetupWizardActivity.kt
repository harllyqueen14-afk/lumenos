package com.liquidos.app.system

import android.content.ComponentName
import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import com.liquidos.app.MainActivity
import com.liquidos.app.ui.LuminousFirstTimeSetupScreen
import com.liquidos.core.LumenPreferences
import com.liquidos.core.PrivilegedOsBridge
import com.liquidos.feature.lockscreen.BootWelcomeScreen
import com.liquidos.theme.LiquidTheme
import com.liquidos.theme.WallpaperPreset
import com.liquidos.theme.resolveLiquidPalette

private enum class FirstBootStage {
    BOOT_AND_HELLO,
    SETUP_WIZARD,
}

/**
 * Primary AOSP Setup Wizard activity (CATEGORY_SETUP_WIZARD / high-priority HOME during OOBE).
 * Plays the sequential LUMINOUS boot logo -> 7-language Liquid Glass Hello animation,
 * runs the 8-step setup wizard with Skip on every optional step, commits DEVICE_PROVISIONED
 * when running in /system/priv-app, and hands off permanently to MainActivity.
 */
class SetupWizardActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val prefs = LumenPreferences(this)
        if (prefs.onboardingComplete) {
            launchHomeAndFinish()
            return
        }

        setContent {
            val context = LocalContext.current
            var stage by remember { mutableStateOf(FirstBootStage.BOOT_AND_HELLO) }
            val palette = remember {
                resolveLiquidPalette(
                    context = context,
                    darkTheme = false,
                    dynamicWallpaperColor = false,
                    wallpaperPreset = WallpaperPreset.AURORA_LIGHT,
                )
            }

            LiquidTheme(palette = palette) {
                when (stage) {
                    FirstBootStage.BOOT_AND_HELLO -> {
                        BootWelcomeScreen(
                            onFinished = { stage = FirstBootStage.SETUP_WIZARD },
                        )
                    }
                    FirstBootStage.SETUP_WIZARD -> {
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

                                PrivilegedOsBridge.set24HourTimeFormat(context, profile.use24Hour)
                                PrivilegedOsBridge.markDeviceProvisioned(
                                    context = context,
                                    setupWizardComponent = ComponentName(context, SetupWizardActivity::class.java),
                                )
                                launchHomeAndFinish()
                            },
                        )
                    }
                }
            }
        }
    }

    private fun launchHomeAndFinish() {
        val homeIntent = Intent(this, MainActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
        startActivity(homeIntent)
        finish()
    }
}
