package com.liquidos.feature.controlcenter.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AirplanemodeActive
import androidx.compose.material.icons.rounded.Bluetooth
import androidx.compose.material.icons.rounded.Cast
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.FlashlightOn
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.SignalCellularAlt
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material.icons.rounded.SkipPrevious
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material.icons.rounded.VolumeUp
import androidx.compose.material.icons.rounded.WbSunny
import androidx.compose.material.icons.rounded.Wifi
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.liquidos.feature.controlcenter.model.ControlCenterUiState

@Composable
fun ControlCenterOverlay(
    uiState: ControlCenterUiState,
    onBrightnessChange: (Float) -> Unit,
    onVolumeChange: (Float) -> Unit,
    onToggleTorch: () -> Unit,
    onToggleAutoRotate: () -> Unit,
    onToggleDarkMode: () -> Unit,
    onOpenWifiPanel: () -> Unit,
    onOpenBluetooth: () -> Unit,
    onOpenSettings: () -> Unit,
    onRequestWriteSettings: () -> Unit,
    onClose: () -> Unit,
) {
    var airplaneOn by remember { mutableStateOf(false) }
    var cellularOn by remember { mutableStateOf(true) }
    var focusOn by remember { mutableStateOf(false) }
    var mirroringOn by remember { mutableStateOf(false) }
    var isPlaying by remember { mutableStateOf(true) }

    val glassSurface = Color(0x66141A24)
    val rimBorder = Color.White.copy(alpha = 0.16f)

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0x880B1018))
            .clickable { onClose() }
            .safeDrawingPadding()
            .padding(horizontal = 20.dp, vertical = 14.dp),
    ) {
        Column(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.SpaceBetween,
        ) {
            // Minimal top bar with close button
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = "Control Center",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color.White.copy(alpha = 0.9f),
                )
                Box(
                    modifier = Modifier
                        .size(30.dp)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.18f))
                        .clickable { onClose() },
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = "Close Control Center",
                        tint = Color.White,
                        modifier = Modifier.size(15.dp),
                    )
                }
            }

            // Main iOS Control Center layout
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable(enabled = false) { },
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                // Row 1: 2x2 Connectivity Pod + Now Playing Tile
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    // Connectivity 2x2 pod
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .aspectRatio(1f)
                            .clip(RoundedCornerShape(28.dp))
                            .background(glassSurface)
                            .border(1.dp, rimBorder, RoundedCornerShape(28.dp))
                            .padding(14.dp),
                    ) {
                        Column(
                            modifier = Modifier.fillMaxSize(),
                            verticalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                            ) {
                                ConnectivityOrb(
                                    icon = Icons.Rounded.AirplanemodeActive,
                                    active = airplaneOn,
                                    activeColor = Color(0xFFFF9500),
                                    contentDescription = "Airplane Mode",
                                    onClick = {
                                        airplaneOn = !airplaneOn
                                        if (airplaneOn) cellularOn = false else cellularOn = true
                                    },
                                )
                                ConnectivityOrb(
                                    icon = Icons.Rounded.SignalCellularAlt,
                                    active = cellularOn,
                                    activeColor = Color(0xFF34C759),
                                    contentDescription = "Cellular",
                                    onClick = { cellularOn = !cellularOn },
                                )
                            }
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                            ) {
                                ConnectivityOrb(
                                    icon = Icons.Rounded.Wifi,
                                    active = !airplaneOn,
                                    activeColor = Color(0xFF007AFF),
                                    contentDescription = "Wi-Fi",
                                    onClick = onOpenWifiPanel,
                                )
                                ConnectivityOrb(
                                    icon = Icons.Rounded.Bluetooth,
                                    active = !airplaneOn,
                                    activeColor = Color(0xFF007AFF),
                                    contentDescription = "Bluetooth",
                                    onClick = onOpenBluetooth,
                                )
                            }
                        }
                    }

                    // Now Playing tile
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .aspectRatio(1f)
                            .clip(RoundedCornerShape(28.dp))
                            .background(glassSurface)
                            .border(1.dp, rimBorder, RoundedCornerShape(28.dp))
                            .padding(14.dp),
                        verticalArrangement = Arrangement.SpaceBetween,
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.End,
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.MusicNote,
                                contentDescription = null,
                                tint = Color.White.copy(alpha = 0.65f),
                                modifier = Modifier.size(16.dp),
                            )
                        }
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                text = "Glacier Drift",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = Color.White,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Text(
                                text = "Kaito Sato",
                                fontSize = 11.sp,
                                color = Color.White.copy(alpha = 0.65f),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.SkipPrevious,
                                contentDescription = "Previous track",
                                tint = Color.White.copy(alpha = 0.9f),
                                modifier = Modifier.size(20.dp),
                            )
                            Icon(
                                imageVector = if (isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                                contentDescription = if (isPlaying) "Pause" else "Play",
                                tint = Color.White,
                                modifier = Modifier
                                    .size(26.dp)
                                    .clickable { isPlaying = !isPlaying },
                            )
                            Icon(
                                imageVector = Icons.Rounded.SkipNext,
                                contentDescription = "Next track",
                                tint = Color.White.copy(alpha = 0.9f),
                                modifier = Modifier.size(20.dp),
                            )
                        }
                    }
                }

                // Row 2: Asymmetric left toggles + right vertical Brightness/Volume capsules
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(196.dp),
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxHeight(),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .weight(1f),
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            SquareModule(
                                icon = Icons.Rounded.Lock,
                                active = !uiState.autoRotateEnabled,
                                activeContentColor = Color(0xFFFF3B30),
                                contentDescription = "Orientation Lock",
                                onClick = {
                                    if (uiState.canWriteSettings) onToggleAutoRotate()
                                    else onRequestWriteSettings()
                                },
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxHeight(),
                            )
                            SquareModule(
                                icon = Icons.Rounded.DarkMode,
                                active = uiState.darkModeEnabled,
                                activeContentColor = Color(0xFF0F172A),
                                contentDescription = "Appearance",
                                onClick = onToggleDarkMode,
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxHeight(),
                            )
                        }

                        WidePillModule(
                            icon = Icons.Rounded.Cast,
                            label = "Screen Mirroring",
                            active = mirroringOn,
                            activeContentColor = Color(0xFF0F172A),
                            onClick = { mirroringOn = !mirroringOn },
                        )

                        WidePillModule(
                            icon = Icons.Rounded.DarkMode,
                            label = if (focusOn) "Do Not Disturb" else "Focus",
                            active = focusOn,
                            activeContentColor = Color(0xFF5E5CE6),
                            onClick = { focusOn = !focusOn },
                        )
                    }

                    Row(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxHeight(),
                        horizontalArrangement = Arrangement.spacedBy(14.dp),
                    ) {
                        IosVerticalCapsuleSlider(
                            value = uiState.brightness,
                            icon = Icons.Rounded.WbSunny,
                            contentDescription = "Brightness",
                            onValueChange = {
                                if (uiState.canWriteSettings) onBrightnessChange(it)
                                else onRequestWriteSettings()
                            },
                            modifier = Modifier
                                .weight(1f)
                                .fillMaxHeight(),
                        )
                        IosVerticalCapsuleSlider(
                            value = uiState.volume,
                            icon = Icons.Rounded.VolumeUp,
                            contentDescription = "Volume",
                            onValueChange = onVolumeChange,
                            modifier = Modifier
                                .weight(1f)
                                .fillMaxHeight(),
                        )
                    }
                }

                // Row 3: Quick utility modules
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    SquareModule(
                        icon = Icons.Rounded.FlashlightOn,
                        active = uiState.torchEnabled,
                        activeContentColor = Color(0xFF007AFF),
                        contentDescription = "Flashlight",
                        onClick = onToggleTorch,
                        modifier = Modifier
                            .weight(1f)
                            .aspectRatio(1f),
                    )
                    SquareModule(
                        icon = Icons.Rounded.Timer,
                        active = false,
                        activeContentColor = Color.White,
                        contentDescription = "Timer",
                        onClick = onClose,
                        modifier = Modifier
                            .weight(1f)
                            .aspectRatio(1f),
                    )
                    SquareModule(
                        icon = Icons.Rounded.Wifi,
                        active = false,
                        activeContentColor = Color.White,
                        contentDescription = "Network Panel",
                        onClick = onOpenWifiPanel,
                        modifier = Modifier
                            .weight(1f)
                            .aspectRatio(1f),
                    )
                    SquareModule(
                        icon = Icons.Rounded.Settings,
                        active = false,
                        activeContentColor = Color.White,
                        contentDescription = "Settings",
                        onClick = onOpenSettings,
                        modifier = Modifier
                            .weight(1f)
                            .aspectRatio(1f),
                    )
                }
            }

            // Bottom Home Grabber bar
            Box(
                modifier = Modifier.fillMaxWidth(),
                contentAlignment = Alignment.Center,
            ) {
                Box(
                    modifier = Modifier
                        .width(120.dp)
                        .height(5.dp)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.5f))
                        .clickable { onClose() },
                )
            }
        }
    }
}

@Composable
private fun ConnectivityOrb(
    icon: ImageVector,
    active: Boolean,
    activeColor: Color,
    contentDescription: String,
    onClick: () -> Unit,
) {
    Box(
        modifier = Modifier
            .size(54.dp)
            .clip(CircleShape)
            .background(if (active) activeColor else Color.White.copy(alpha = 0.16f))
            .clickable { onClick() },
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            imageVector = icon,
            contentDescription = contentDescription,
            tint = Color.White,
            modifier = Modifier.size(22.dp),
        )
    }
}

@Composable
private fun SquareModule(
    icon: ImageVector,
    active: Boolean,
    activeContentColor: Color,
    contentDescription: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val bg = if (active) Color.White.copy(alpha = 0.94f) else Color(0x66141A24)
    val tint = if (active) activeContentColor else Color.White
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(22.dp))
            .background(bg)
            .border(1.dp, Color.White.copy(alpha = 0.16f), RoundedCornerShape(22.dp))
            .clickable { onClick() },
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            imageVector = icon,
            contentDescription = contentDescription,
            tint = tint,
            modifier = Modifier.size(24.dp),
        )
    }
}

@Composable
private fun WidePillModule(
    icon: ImageVector,
    label: String,
    active: Boolean,
    activeContentColor: Color,
    onClick: () -> Unit,
) {
    val bg = if (active) Color.White.copy(alpha = 0.94f) else Color(0x66141A24)
    val tint = if (active) activeContentColor else Color.White
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(54.dp)
            .clip(RoundedCornerShape(22.dp))
            .background(bg)
            .border(1.dp, Color.White.copy(alpha = 0.16f), RoundedCornerShape(22.dp))
            .clickable { onClick() }
            .padding(horizontal = 14.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = tint,
            modifier = Modifier.size(20.dp),
        )
        Text(
            text = label,
            fontSize = 12.sp,
            fontWeight = FontWeight.SemiBold,
            color = tint,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

@Composable
private fun IosVerticalCapsuleSlider(
    value: Float,
    icon: ImageVector,
    contentDescription: String,
    onValueChange: (Float) -> Unit,
    modifier: Modifier = Modifier,
) {
    var heightPx by remember { mutableStateOf(1) }
    val clamped = value.coerceIn(0f, 1f)

    Box(
        modifier = modifier
            .clip(RoundedCornerShape(24.dp))
            .background(Color(0x66141A24))
            .border(1.dp, Color.White.copy(alpha = 0.16f), RoundedCornerShape(24.dp))
            .onSizeChanged { heightPx = it.height.coerceAtLeast(1) }
            .pointerInput(heightPx) {
                detectVerticalDragGestures { _, dragAmount ->
                    val delta = -dragAmount / heightPx.toFloat()
                    onValueChange((clamped + delta).coerceIn(0f, 1f))
                }
            },
        contentAlignment = Alignment.BottomCenter,
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .fillMaxHeight(clamped)
                .background(Color.White.copy(alpha = 0.94f)),
        )
        Icon(
            imageVector = icon,
            contentDescription = contentDescription,
            tint = if (clamped > 0.25f) Color(0xFF2C2C2E) else Color.White.copy(alpha = 0.9f),
            modifier = Modifier
                .padding(bottom = 16.dp)
                .size(22.dp),
        )
    }
}
