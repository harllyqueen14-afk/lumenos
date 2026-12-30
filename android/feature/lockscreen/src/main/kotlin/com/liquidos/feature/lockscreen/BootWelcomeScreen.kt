package com.liquidos.feature.lockscreen

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay

enum class StartupStage { BOOT, GAP, WELCOME }

data class WelcomeGreeting(val word: String, val language: String, val sizeSp: Float)

private val MultilingualGreetings = listOf(
    WelcomeGreeting("Hello", "English", 56f),
    WelcomeGreeting("Bonjour", "Français", 50f),
    WelcomeGreeting("مرحباً", "العربية", 58f),
    WelcomeGreeting("Hola", "Español", 58f),
    WelcomeGreeting("Hallo", "Deutsch", 56f),
    WelcomeGreeting("こんにちは", "日本語", 42f),
    WelcomeGreeting("안녕하세요", "한국어", 44f),
)

/**
 * Strictly sequential startup experience:
 * 1) Pure black screen with the official LUMINOUS optical prism logo & wordmark.
 * 2) Clean brief dark breath (never overlapping logo and welcome).
 * 3) iPhone-inspired 7-language Welcome screen using translucent Liquid Glass typography.
 */
@Composable
fun BootWelcomeScreen(
    onFinished: () -> Unit,
    modifier: Modifier = Modifier,
) {
    var stage by remember { mutableStateOf(StartupStage.BOOT) }
    var greetingIndex by remember { mutableIntStateOf(0) }

    LaunchedEffect(stage) {
        when (stage) {
            StartupStage.BOOT -> {
                delay(2700L)
                stage = StartupStage.GAP
            }
            StartupStage.GAP -> {
                delay(420L)
                stage = StartupStage.WELCOME
            }
            StartupStage.WELCOME -> {
                while (true) {
                    delay(2200L)
                    greetingIndex = (greetingIndex + 1) % MultilingualGreetings.size
                }
            }
        }
    }

    val infiniteTransition = rememberInfiniteTransition(label = "luminous_startup")
    val haloAlpha by infiniteTransition.animateFloat(
        initialValue = 0.45f,
        targetValue = 0.92f,
        animationSpec = infiniteRepeatable(tween(2400), RepeatMode.Reverse),
        label = "halo_alpha",
    )
    val shimmerShift by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 900f,
        animationSpec = infiniteRepeatable(tween(5200, easing = LinearEasing), RepeatMode.Reverse),
        label = "glass_shimmer",
    )

    if (stage == StartupStage.BOOT || stage == StartupStage.GAP) {
        val visible = stage == StartupStage.BOOT
        Box(
            modifier = modifier
                .fillMaxSize()
                .background(Color.Black),
            contentAlignment = Alignment.Center,
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.alpha(if (visible) 1f else 0f),
            ) {
                Box(contentAlignment = Alignment.Center, modifier = Modifier.size(120.dp)) {
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        val cx = size.width / 2f
                        val cy = size.height / 2f
                        drawCircle(
                            brush = Brush.radialGradient(
                                colors = listOf(
                                    Color.White.copy(alpha = 0.28f * haloAlpha),
                                    Color(0xFFA5D4FF).copy(alpha = 0.14f * haloAlpha),
                                    Color.Transparent,
                                ),
                                center = Offset(cx, cy),
                                radius = size.minDimension * 0.56f,
                            ),
                        )
                        drawCircle(
                            color = Color.White.copy(alpha = 0.72f),
                            radius = size.minDimension * 0.34f,
                            style = Stroke(width = 3.5f),
                        )
                        val r = size.minDimension * 0.28f
                        val star = Path().apply {
                            moveTo(cx, cy - r)
                            cubicTo(cx + r * 0.08f, cy - r * 0.2f, cx + r * 0.2f, cy - r * 0.08f, cx + r, cy)
                            cubicTo(cx + r * 0.2f, cy + r * 0.08f, cx + r * 0.08f, cy + r * 0.2f, cx, cy + r)
                            cubicTo(cx - r * 0.08f, cy + r * 0.2f, cx - r * 0.2f, cy + r * 0.08f, cx - r, cy)
                            cubicTo(cx - r * 0.2f, cy - r * 0.08f, cx - r * 0.08f, cy - r * 0.2f, cx, cy - r)
                            close()
                        }
                        drawPath(
                            path = star,
                            brush = Brush.linearGradient(
                                colors = listOf(Color.White, Color(0xFFDCEBFF), Color(0xFF94A3B8)),
                            ),
                        )
                        drawCircle(color = Color.White, radius = 6f, center = Offset(cx, cy))
                    }
                }
                Spacer(modifier = Modifier.height(22.dp))
                Text(
                    text = "LUMINOUS",
                    color = Color.White,
                    fontSize = 19.sp,
                    fontWeight = FontWeight.SemiBold,
                    letterSpacing = 7.sp,
                )
            }
        }
    } else {
        val greeting = MultilingualGreetings[greetingIndex]
        val glassBrush = Brush.linearGradient(
            colors = listOf(
                Color.White.copy(alpha = 0.96f),
                Color(0xFFC4E0FF).copy(alpha = 0.68f),
                Color.White,
                Color(0xFFC6D2FF).copy(alpha = 0.66f),
                Color(0xFFF8DAEE).copy(alpha = 0.80f),
            ),
            start = Offset(shimmerShift - 300f, 0f),
            end = Offset(shimmerShift + 300f, 220f),
        )

        Box(
            modifier = modifier
                .fillMaxSize()
                .background(
                    Brush.linearGradient(
                        colors = listOf(
                            Color(0xFFE8F0FA),
                            Color(0xFFF4F6FA),
                            Color(0xFFE9ECF5),
                            Color(0xFFDFEBF8),
                        ),
                    ),
                )
                .padding(horizontal = 24.dp, vertical = 48.dp),
        ) {
            Text(
                text = "LUMINOUS",
                fontSize = 11.sp,
                fontWeight = FontWeight.Medium,
                letterSpacing = 3.sp,
                color = Color(0x99475569),
                modifier = Modifier.align(Alignment.TopCenter),
            )

            Column(
                modifier = Modifier.align(Alignment.Center),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                AnimatedContent(
                    targetState = greeting,
                    transitionSpec = {
                        (fadeIn(tween(650)) + scaleIn(tween(650), initialScale = 0.92f)) togetherWith
                            (fadeOut(tween(520)) + scaleOut(tween(520), targetScale = 0.94f))
                    },
                    label = "greeting_liquid_glass",
                ) { item ->
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = item.word,
                            style = TextStyle(
                                brush = glassBrush,
                                fontSize = item.sizeSp.sp,
                                fontWeight = FontWeight.SemiBold,
                                letterSpacing = (-1.6).sp,
                            ),
                        )
                        Spacer(modifier = Modifier.height(14.dp))
                        Text(
                            text = item.language,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium,
                            color = Color(0xB3475569),
                        )
                    }
                }

                Spacer(modifier = Modifier.height(18.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    MultilingualGreetings.forEachIndexed { idx, _ ->
                        Box(
                            modifier = Modifier
                                .height(6.dp)
                                .width(if (idx == greetingIndex) 20.dp else 6.dp)
                                .clip(CircleShape)
                                .background(
                                    if (idx == greetingIndex) Color(0xA61E293B) else Color(0x4064748B),
                                ),
                        )
                    }
                }
            }

            Box(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .clip(RoundedCornerShape(999.dp))
                    .background(Color.White.copy(alpha = 0.72f))
                    .border(1.dp, Color.White.copy(alpha = 0.9f), RoundedCornerShape(999.dp))
                    .clickable { onFinished() }
                    .padding(horizontal = 32.dp, vertical = 14.dp),
            ) {
                Text(
                    text = "Get Started",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFF0F172A),
                )
            }
        }
    }
}
