package com.liquidos.designsystem.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.liquidos.designsystem.tokens.GlassMaterial
import com.liquidos.designsystem.tokens.LiquidShapes
import com.liquidos.designsystem.tokens.LiquidSpacing
import com.liquidos.designsystem.tokens.LiquidTypography
import com.liquidos.theme.LiquidThemeDefaults

@Composable
fun LiquidGlassPanel(
    modifier: Modifier = Modifier,
    title: String? = null,
    subtitle: String? = null,
    material: GlassMaterial = GlassMaterial.REGULAR,
    contentPadding: PaddingValues = PaddingValues(LiquidSpacing.Md),
    content: @Composable ColumnScope.() -> Unit,
) {
    val palette = LiquidThemeDefaults.colors

    LiquidGlassSurface(
        modifier = modifier,
        material = material,
        shape = LiquidShapes.CardMedium,
    ) {
        Column(
            modifier = Modifier.padding(contentPadding),
            verticalArrangement = Arrangement.spacedBy(LiquidSpacing.Sm),
        ) {
            if (title != null || subtitle != null) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    if (title != null) {
                        Text(
                            text = title,
                            style = LiquidTypography.titleMedium,
                            color = palette.onSurfacePrimary,
                        )
                    }
                    if (subtitle != null) {
                        Text(
                            text = subtitle,
                            style = LiquidTypography.labelMedium,
                            color = palette.onSurfaceTertiary,
                        )
                    }
                }
            }
            content()
        }
    }
}
