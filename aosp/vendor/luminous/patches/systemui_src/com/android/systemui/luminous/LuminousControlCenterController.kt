package com.android.systemui.luminous

import android.bluetooth.BluetoothManager
import android.content.Context
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import android.media.AudioManager
import android.net.wifi.WifiManager
import android.provider.Settings

enum class ShadeDragRegion {
    LEFT_NOTIFICATIONS,
    RIGHT_CONTROL_CENTER,
}

data class ControlCenterSystemSnapshot(
    val wifiEnabled: Boolean,
    val bluetoothEnabled: Boolean,
    val airplaneMode: Boolean,
    val torchEnabled: Boolean,
    val autoRotate: Boolean,
    val brightnessFraction: Float,
    val mediaVolumeFraction: Float,
)

/**
 * Native Android 15 SystemUI Control Center controller.
 * Unlike user-space launchers, running inside com.android.systemui holds
 * STATUS_BAR, NETWORK_SETTINGS, and WRITE_SECURE_SETTINGS directly.
 */
class LuminousControlCenterController(
    private val context: Context,
) {
    private val wifiManager = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as? WifiManager
    private val bluetoothManager = context.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager
    private val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
    private val cameraManager = context.getSystemService(Context.CAMERA_SERVICE) as CameraManager
    private var torchActive = false

    /**
     * Implements iOS-style top edge split:
     * - Pulling down from the top-right 42% of the status bar opens LUMINOUS Control Center.
     * - Pulling down from the top-left 58% opens the Liquid Glass Notification Center.
     */
    fun resolveShadeRegion(touchX: Float, displayWidthPx: Int): ShadeDragRegion {
        if (displayWidthPx <= 0) return ShadeDragRegion.LEFT_NOTIFICATIONS
        val ratio = touchX / displayWidthPx.toFloat()
        return if (ratio >= 0.58f) {
            ShadeDragRegion.RIGHT_CONTROL_CENTER
        } else {
            ShadeDragRegion.LEFT_NOTIFICATIONS
        }
    }

    fun readSnapshot(): ControlCenterSystemSnapshot {
        val maxVol = audioManager.getStreamMaxVolume(AudioManager.STREAM_MUSIC).coerceAtLeast(1)
        val curVol = audioManager.getStreamVolume(AudioManager.STREAM_MUSIC)
        val curBright = runCatching {
            Settings.System.getInt(context.contentResolver, Settings.System.SCREEN_BRIGHTNESS, 180)
        }.getOrDefault(180)
        val airplane = runCatching {
            Settings.Global.getInt(context.contentResolver, Settings.Global.AIRPLANE_MODE_ON, 0) == 1
        }.getOrDefault(false)
        val autoRotate = runCatching {
            Settings.System.getInt(context.contentResolver, Settings.System.ACCELEROMETER_ROTATION, 1) == 1
        }.getOrDefault(true)

        return ControlCenterSystemSnapshot(
            wifiEnabled = runCatching { wifiManager?.isWifiEnabled == true }.getOrDefault(false),
            bluetoothEnabled = runCatching { bluetoothManager?.adapter?.isEnabled == true }.getOrDefault(false),
            airplaneMode = airplane,
            torchEnabled = torchActive,
            autoRotate = autoRotate,
            brightnessFraction = (curBright / 255f).coerceIn(0f, 1f),
            mediaVolumeFraction = (curVol.toFloat() / maxVol.toFloat()).coerceIn(0f, 1f),
        )
    }

    @Suppress("DEPRECATION")
    fun setWifiEnabled(enabled: Boolean): Boolean {
        return runCatching { wifiManager?.setWifiEnabled(enabled) ?: false }.getOrDefault(false)
    }

    fun setScreenBrightness(fraction: Float) {
        val value = (fraction.coerceIn(0.05f, 1f) * 255f).toInt()
        runCatching {
            Settings.System.putInt(context.contentResolver, Settings.System.SCREEN_BRIGHTNESS, value)
        }
    }

    fun setMediaVolume(fraction: Float) {
        val max = audioManager.getStreamMaxVolume(AudioManager.STREAM_MUSIC).coerceAtLeast(1)
        val target = (fraction.coerceIn(0f, 1f) * max).toInt()
        audioManager.setStreamVolume(AudioManager.STREAM_MUSIC, target, 0)
    }

    fun toggleTorch(enable: Boolean): Boolean {
        val id = runCatching {
            cameraManager.cameraIdList.firstOrNull { camId ->
                cameraManager.getCameraCharacteristics(camId)
                    .get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true
            }
        }.getOrNull() ?: return false

        return runCatching {
            cameraManager.setTorchMode(id, enable)
            torchActive = enable
            true
        }.getOrDefault(false)
    }
}
