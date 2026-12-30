package com.liquidos.feature.dynamicisland.ui

import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.liquidos.designsystem.components.LiquidGlassSurface
import com.liquidos.designsystem.tokens.GlassMaterial
import com.liquidos.designsystem.tokens.LiquidTypography
import com.liquidos.feature.dynamicisland.model.DynamicIslandUiState
import com.liquidos.feature.dynamicisland.model.IslandActivity
import com.liquidos.theme.LiquidThemeDefaults

@Composable
fun DynamicIslandCapsule(
    uiState: DynamicIslandUiState,
    onToggleExpanded: () -> Unit,
    onToggleMediaPlay: () -> Unit,
    onNextTrack: () -> Unit,
    onToggleTimer: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val palette = LiquidThemeDefaults.colors
    val expanded = uiState.isExpanded && uiState.activity !is IslandActivity.Idle

    Box(
        modifier = modifier
            .animateContentSize(
                animationSpec = spring(
                    dampingRatio = 0.78f,
                    stiffness = Spring.StiffnessMediumLow,
                ),
            )
            .clip(CircleShape)
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
            ) { onToggleExpanded() },
    ) {
        LiquidGlassSurface(
            material = GlassMaterial.THICK,
            cornerRadiusOverride = if (expanded) 28.dp else 99.dp,
            modifier = if (expanded) Modifier.fillMaxWidth().padding(horizontal = 8.dp) else Modifier,
        ) {
            when (val activity = uiState.activity) {
                IslandActivity.Idle -> {
                    Box(
                        modifier = Modifier
                            .width(96.dp)
                            .height(26.dp),
                        contentAlignment = Alignment.Center,
                    ) {
                        Box(
                            modifier = Modifier
                                .size(8.dp)
                                .clip(CircleShape)
                                .background(palette.onSurfaceTertiary.copy(alpha = 0.45f)),
                        )
                    }
                }

                is IslandActivity.Media -> {
                    if (!expanded) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.MusicNote,
                                contentDescription = null,
                                tint = palette.accent,
                                modifier = Modifier.size(14.dp),
                            )
                            Text(
                                text = activity.title,
                                style = LiquidTypography.labelMedium,
                                color = palette.onSurfacePrimary,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    } else {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 18.dp, vertical = 14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = activity.title,
                                    style = LiquidTypography.titleMedium,
                                    color = palette.onSurfacePrimary,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                Text(
                                    text = activity.artist,
                                    style = LiquidTypography.labelMedium,
                                    color = palette.onSurfaceTertiary,
                                )
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Box(
                                    modifier = Modifier
                                        .size(36.dp)
                                        .clip(CircleShape)
                                        .background(palette.accent)
                                        .clickable { onToggleMediaPlay() },
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Icon(
                                        imageVector = if (activity.isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                                        contentDescription = if (activity.isPlaying) "Pause" else "Play",
                                        tint = Color.White,
                                        modifier = Modifier.size(18.dp),
                                    )
                                }
                                Box(
                                    modifier = Modifier
                                        .size(36.dp)
                                        .clip(CircleShape)
                                        .background(palette.surfaceThin)
                                        .clickable { onNextTrack() },
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.SkipNext,
                                        contentDescription = "Next track",
                                        tint = palette.onSurfacePrimary,
                                        modifier = Modifier.size(18.dp),
                                    )
                                }
                            }
                        }
                    }
                }

                is IslandActivity.Timer -> {
                    val mins = activity.remainingSeconds / 60
                    val secs = activity.remainingSeconds % 60
                    val formatted = "%02d:%02d".format(mins, secs)

                    if (!expanded) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Timer,
                                contentDescription = null,
                                tint = palette.accent,
                                modifier = Modifier.size(14.dp),
                            )
                            Text(
                                text = formatted,
                                style = LiquidTypography.labelMedium,
                                color = palette.onSurfacePrimary,
                            )
                        }
                    } else {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 18.dp, vertical = 14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Column {
                                Text(
                                    text = activity.label,
                                    style = LiquidTypography.labelMedium,
                                    color = palette.onSurfaceTertiary,
                                )
                                Text(
                                    text = formatted,
                                    style = LiquidTypography.titleLarge,
                                    color = palette.onSurfacePrimary,
                                )
                            }
                            Box(
                                modifier = Modifier
                                    .size(38.dp)
                                    .clip(CircleShape)
                                    .background(palette.accent)
                                    .clickable { onToggleTimer() },
                                contentAlignment = Alignment.Center,
                            ) {
                                Icon(
                                    imageVector = if (activity.isRunning) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                                    contentDescription = "Toggle timer",
                                    tint = Color.White,
                                    modifier = Modifier.size(18.dp),
                                )
                            }
                        }
                    }
                }

                is IslandActivity.Alert -> {
                    Row(
                        modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Notifications,
                            contentDescription = null,
                            tint = palette.accent,
                            modifier = Modifier.size(16.dp),
                        )
                        Column {
                            Text(
                                text = activity.title,
                                style = LiquidTypography.labelMedium,
                                color = palette.onSurfacePrimary,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                            if (expanded) {
                                Text(
                                    text = "${activity.appName} · ${activity.message}",
                                    style = LiquidTypography.labelMedium,
                                    color = palette.onSurfaceTertiary,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
