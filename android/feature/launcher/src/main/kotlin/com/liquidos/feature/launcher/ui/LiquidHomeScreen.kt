package com.liquidos.feature.launcher.ui

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Apps
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.liquidos.designsystem.components.LiquidGlassSurface
import com.liquidos.designsystem.tokens.GlassMaterial
import com.liquidos.designsystem.tokens.LiquidSpacing
import com.liquidos.designsystem.tokens.LiquidTypography
import com.liquidos.feature.launcher.model.AppCategory
import com.liquidos.feature.launcher.model.InstalledApp
import com.liquidos.feature.launcher.model.LauncherUiState
import com.liquidos.theme.LiquidThemeDefaults
import java.time.LocalDate
import java.time.LocalTime
import java.time.format.DateTimeFormatter

@Composable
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
    val palette = LiquidThemeDefaults.colors
    val timeLabel = remember { LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm")) }
    val dateLabel = remember { LocalDate.now().format(DateTimeFormatter.ofPattern("EEE, MMM d")) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.linearGradient(
                    listOf(
                        palette.background,
                        palette.ambientGlowPrimary,
                        palette.ambientGlowSecondary,
                        palette.background,
                    ),
                ),
            ),
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .safeDrawingPadding()
                .padding(horizontal = LiquidSpacing.Md, vertical = LiquidSpacing.Sm),
            verticalArrangement = Arrangement.spacedBy(LiquidSpacing.Md),
        ) {
            // Top Ambient Clock + Smart Weather/Date Glass Header
            LiquidGlassSurface(
                material = GlassMaterial.THIN,
                cornerRadiusOverride = 28.dp,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp, vertical = 16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column {
                        Text(
                            text = timeLabel,
                            style = LiquidTypography.displayLarge,
                            color = palette.onSurfacePrimary,
                        )
                        Text(
                            text = "$dateLabel · LUMENOS",
                            style = LiquidTypography.labelMedium,
                            color = palette.onSurfaceTertiary,
                        )
                    }

                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        LiquidGlassSurface(
                            material = GlassMaterial.ULTRA_THIN,
                            cornerRadiusOverride = 14.dp,
                            modifier = Modifier.clickable { onOpenNotifications() },
                        ) {
                            Text(
                                text = "Alerts",
                                style = LiquidTypography.labelMedium,
                                color = palette.onSurfaceSecondary,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                            )
                        }
                        LiquidGlassSurface(
                            material = GlassMaterial.ULTRA_THIN,
                            cornerRadiusOverride = 14.dp,
                            modifier = Modifier.clickable { onOpenControlCenter() },
                        ) {
                            Text(
                                text = "Controls",
                                style = LiquidTypography.labelMedium,
                                color = palette.accent,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                            )
                        }
                        LiquidGlassSurface(
                            material = GlassMaterial.ULTRA_THIN,
                            cornerRadiusOverride = 14.dp,
                            modifier = Modifier.clickable {
                                if (uiState.isDefaultHome) onOpenDesignPreview() else onRequestDefaultHome()
                            },
                        ) {
                            Text(
                                text = if (uiState.isDefaultHome) "Studio" else "Home",
                                style = LiquidTypography.labelMedium,
                                color = palette.onSurfaceSecondary,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                            )
                        }
                    }
                }
            }

            // Installed App Icon Grid (4 columns)
            LazyVerticalGrid(
                columns = GridCells.Fixed(4),
                modifier = Modifier.weight(1f),
                contentPadding = PaddingValues(vertical = 4.dp),
                verticalArrangement = Arrangement.spacedBy(18.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                items(
                    items = uiState.homeGridApps.take(16),
                    key = { it.id },
                ) { app ->
                    LiquidAppIconTile(
                        app = app,
                        showLabel = true,
                        onClick = { onLaunchApp(app) },
                        onLongClick = { onToggleDockPin(app) },
                    )
                }
            }

            // Floating Glass Search Pill
            LiquidGlassSurface(
                material = GlassMaterial.THIN,
                cornerRadiusOverride = 99.dp,
                modifier = Modifier
                    .align(Alignment.CenterHorizontally)
                    .clickable { onDrawerOpenChange(true) },
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 18.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Search,
                        contentDescription = "Search apps",
                        tint = palette.onSurfaceSecondary,
                        modifier = Modifier.size(16.dp),
                    )
                    Text(
                        text = "Search",
                        style = LiquidTypography.labelMedium,
                        color = palette.onSurfaceSecondary,
                    )
                }
            }

            // Liquid Glass Floating Dock
            LiquidGlassSurface(
                material = GlassMaterial.THICK,
                cornerRadiusOverride = 32.dp,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 14.dp, vertical = 12.dp),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    uiState.dockApps.forEach { app ->
                        LiquidAppIconTile(
                            app = app,
                            iconSize = 54.dp,
                            showLabel = false,
                            onClick = { onLaunchApp(app) },
                            onLongClick = { onToggleDockPin(app) },
                        )
                    }
                    LiquidGlassSurface(
                        material = GlassMaterial.ULTRA_THIN,
                        cornerRadiusOverride = 16.dp,
                        modifier = Modifier
                            .size(54.dp)
                            .clickable { onDrawerOpenChange(true) },
                    ) {
                        Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                            Icon(
                                imageVector = Icons.Rounded.Apps,
                                contentDescription = "All Apps",
                                tint = palette.onSurfacePrimary,
                            )
                        }
                    }
                }
            }
        }

        // Translucent App Drawer & Live Search Sheet
        AnimatedVisibility(
            visible = uiState.isDrawerOpen,
            enter = fadeIn() + slideInVertically(initialOffsetY = { it / 3 }),
            exit = fadeOut() + slideOutVertically(targetOffsetY = { it / 3 }),
        ) {
            LiquidAppDrawerOverlay(
                uiState = uiState,
                onSearchQueryChange = onSearchQueryChange,
                onSelectCategory = onSelectCategory,
                onLaunchApp = {
                    onDrawerOpenChange(false)
                    onLaunchApp(it)
                },
                onToggleDockPin = onToggleDockPin,
                onClose = { onDrawerOpenChange(false) },
            )
        }
    }
}

@Composable
private fun LiquidAppDrawerOverlay(
    uiState: LauncherUiState,
    onSearchQueryChange: (String) -> Unit,
    onSelectCategory: (AppCategory?) -> Unit,
    onLaunchApp: (InstalledApp) -> Unit,
    onToggleDockPin: (InstalledApp) -> Unit,
    onClose: () -> Unit,
) {
    val palette = LiquidThemeDefaults.colors

    LiquidGlassSurface(
        material = GlassMaterial.THICK,
        cornerRadiusOverride = 0.dp,
        opacityScale = 1.15f,
        modifier = Modifier.fillMaxSize(),
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .safeDrawingPadding()
                .padding(LiquidSpacing.Md),
            verticalArrangement = Arrangement.spacedBy(LiquidSpacing.Md),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = "App Library",
                    style = LiquidTypography.titleLarge,
                    color = palette.onSurfacePrimary,
                )
                LiquidGlassSurface(
                    material = GlassMaterial.THIN,
                    cornerRadiusOverride = 99.dp,
                    modifier = Modifier
                        .size(40.dp)
                        .clickable { onClose() },
                ) {
                    Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                        Icon(
                            imageVector = Icons.Rounded.Close,
                            contentDescription = "Close drawer",
                            tint = palette.onSurfacePrimary,
                        )
                    }
                }
            }

            // Glass Search Input Field
            LiquidGlassSurface(
                material = GlassMaterial.REGULAR,
                cornerRadiusOverride = 18.dp,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Search,
                        contentDescription = null,
                        tint = palette.onSurfaceTertiary,
                        modifier = Modifier.size(18.dp),
                    )
                    BasicTextField(
                        value = uiState.searchQuery,
                        onValueChange = onSearchQueryChange,
                        singleLine = true,
                        textStyle = LiquidTypography.bodyMedium.copy(color = palette.onSurfacePrimary),
                        cursorBrush = SolidColor(palette.accent),
                        modifier = Modifier.weight(1f),
                        decorationBox = { innerTextField ->
                            if (uiState.searchQuery.isEmpty()) {
                                Text(
                                    text = "Search installed apps…",
                                    style = LiquidTypography.bodyMedium,
                                    color = palette.onSurfaceTertiary,
                                )
                            }
                            innerTextField()
                        },
                    )
                    if (uiState.searchQuery.isNotEmpty()) {
                        Icon(
                            imageVector = Icons.Rounded.Close,
                            contentDescription = "Clear search",
                            tint = palette.onSurfaceTertiary,
                            modifier = Modifier
                                .size(18.dp)
                                .clickable { onSearchQueryChange("") },
                        )
                    }
                }
            }

            // Category Filter Strip
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                CategoryTab("All", uiState.selectedCategory == null) { onSelectCategory(null) }
                CategoryTab("Comms", uiState.selectedCategory == AppCategory.COMMUNICATION) {
                    onSelectCategory(AppCategory.COMMUNICATION)
                }
                CategoryTab("Media", uiState.selectedCategory == AppCategory.MEDIA) {
                    onSelectCategory(AppCategory.MEDIA)
                }
                CategoryTab("Work", uiState.selectedCategory == AppCategory.PRODUCTIVITY) {
                    onSelectCategory(AppCategory.PRODUCTIVITY)
                }
            }

            LazyVerticalGrid(
                columns = GridCells.Fixed(4),
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(18.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                items(
                    items = uiState.filteredDrawerApps,
                    key = { it.id },
                ) { app ->
                    LiquidAppIconTile(
                        app = app,
                        showLabel = true,
                        onClick = { onLaunchApp(app) },
                        onLongClick = { onToggleDockPin(app) },
                    )
                }
            }
        }
    }
}

@Composable
private fun CategoryTab(
    label: String,
    selected: Boolean,
    onClick: () -> Unit,
) {
    val palette = LiquidThemeDefaults.colors
    LiquidGlassSurface(
        material = if (selected) GlassMaterial.REGULAR else GlassMaterial.ULTRA_THIN,
        cornerRadiusOverride = 12.dp,
        modifier = Modifier.clickable { onClick() },
    ) {
        Text(
            text = label,
            style = LiquidTypography.labelMedium,
            color = if (selected) palette.accent else palette.onSurfaceSecondary,
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
        )
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun LiquidAppIconTile(
    app: InstalledApp,
    iconSize: Dp = 56.dp,
    showLabel: Boolean,
    onClick: () -> Unit,
    onLongClick: () -> Unit,
) {
    val palette = LiquidThemeDefaults.colors
    val bitmap = remember(app.id, app.icon) { app.icon?.toSafeBitmap() }

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .clip(RoundedCornerShape(16.dp))
            .combinedClickable(
                onClick = onClick,
                onLongClick = onLongClick,
            )
            .padding(vertical = 2.dp),
    ) {
        LiquidGlassSurface(
            material = GlassMaterial.THIN,
            cornerRadiusOverride = 18.dp,
            modifier = Modifier.size(iconSize),
        ) {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center,
            ) {
                if (bitmap != null) {
                    Image(
                        bitmap = bitmap.asImageBitmap(),
                        contentDescription = app.label,
                        modifier = Modifier
                            .size(iconSize - 12.dp)
                            .clip(RoundedCornerShape(12.dp)),
                    )
                } else {
                    Text(
                        text = app.label.take(1).uppercase(),
                        style = LiquidTypography.titleLarge,
                        color = palette.accent,
                    )
                }
            }
        }
        if (showLabel) {
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = app.label,
                style = LiquidTypography.labelMedium.copy(fontSize = 11.5.sp),
                color = palette.onSurfacePrimary,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                textAlign = TextAlign.Center,
                modifier = Modifier.width(68.dp),
            )
        }
    }
}

private fun Drawable.toSafeBitmap(): Bitmap? = runCatching {
    val w = intrinsicWidth.coerceAtLeast(1)
    val h = intrinsicHeight.coerceAtLeast(1)
    val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    setBounds(0, 0, canvas.width, canvas.height)
    draw(canvas)
    bitmap
}.getOrNull()
