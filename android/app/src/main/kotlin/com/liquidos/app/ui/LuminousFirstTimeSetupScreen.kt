package com.liquidos.app.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

data class FirstTimeSetupProfile(
    val completed: Boolean = false,
    val language: String = "English",
    val region: String = "United States",
    val firstName: String = "",
    val lastName: String = "",
    val wifiNetwork: String? = null,
    val simMode: String = "esim",
    val autoDateTime: Boolean = true,
    val use24Hour: Boolean = true,
    val accountEmail: String = "",
    val isGuest: Boolean = true,
)

private const val TOTAL_STEPS = 8

/**
 * Complete 8-step iPhone-inspired first-time setup wizard for LUMINOUS.
 * Intended to be shown ONLY once after install or factory reset (gated via SharedPreferences/DataStore).
 * Every optional step (including LUMINOUS account) provides a clearly visible Skip button.
 */
@Composable
fun LuminousFirstTimeSetupScreen(
    onFinished: (FirstTimeSetupProfile) -> Unit,
    modifier: Modifier = Modifier,
    onOpenWifiSettings: () -> Unit = {},
    onOpenMobileSettings: () -> Unit = {},
    onOpenDateTimeSettings: () -> Unit = {},
) {
    var step by remember { mutableIntStateOf(0) }
    var profile by remember { mutableStateOf(FirstTimeSetupProfile()) }

    val advance: () -> Unit = {
        if (step < TOTAL_STEPS - 1) step++
        else onFinished(profile.copy(completed = true, isGuest = profile.accountEmail.isBlank()))
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(
                Brush.linearGradient(
                    colors = listOf(Color(0xFFF1F6FD), Color(0xFFE8F0FA)),
                ),
            )
            .safeDrawingPadding()
            .padding(horizontal = 20.dp, vertical = 16.dp),
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Top bar with Back / Step counter / Skip
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = if (step > 0) "Back" else "Setup",
                    color = Color(0xFF007AFF),
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 14.sp,
                    modifier = Modifier.clickable(enabled = step > 0) { step-- },
                )
                Text(
                    text = "Step ${step + 1} of $TOTAL_STEPS",
                    color = Color(0xFF64748B),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Medium,
                )
                if (step < TOTAL_STEPS - 1) {
                    Text(
                        text = "Skip",
                        color = Color(0xFF007AFF),
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 14.sp,
                        modifier = Modifier.clickable {
                            if (step == 6) {
                                profile = profile.copy(accountEmail = "", isGuest = true)
                            }
                            advance()
                        },
                    )
                } else {
                    Spacer(modifier = Modifier.height(1.dp))
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            // 8-segment progress bar
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                repeat(TOTAL_STEPS) { idx ->
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .height(4.dp)
                            .clip(RoundedCornerShape(999.dp))
                            .background(
                                if (idx <= step) Color(0xFF007AFF) else Color(0x220F172A),
                            ),
                    )
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Animated Step Body
            AnimatedContent(
                targetState = step,
                transitionSpec = {
                    (fadeIn() + slideInHorizontally { it / 6 }) togetherWith
                        (fadeOut() + slideOutHorizontally { -it / 6 })
                },
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                label = "setup_step",
            ) { currentStep ->
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    when (currentStep) {
                        0 -> {
                            StepHeader("Language", "Choose your preferred system language.")
                            listOf("English", "Français", "العربية", "Español", "Deutsch", "日本語", "한국어")
                                .forEach { lang ->
                                    ChoiceRow(lang, profile.language == lang) {
                                        profile = profile.copy(language = lang)
                                    }
                                }
                        }
                        1 -> {
                            StepHeader("Country or Region", "Sets regional formats and calendars.")
                            listOf("United States", "France", "Morocco", "Spain", "Germany", "Japan", "South Korea")
                                .forEach { reg ->
                                    ChoiceRow(reg, profile.region == reg) {
                                        profile = profile.copy(region = reg)
                                    }
                                }
                        }
                        2 -> {
                            StepHeader("About You", "Optional local profile. Skip to stay as Guest.")
                            OutlinedTextField(
                                value = profile.firstName,
                                onValueChange = { profile = profile.copy(firstName = it) },
                                label = { Text("First Name") },
                                modifier = Modifier.fillMaxWidth(),
                            )
                            OutlinedTextField(
                                value = profile.lastName,
                                onValueChange = { profile = profile.copy(lastName = it) },
                                label = { Text("Last Name") },
                                modifier = Modifier.fillMaxWidth(),
                            )
                        }
                        3 -> {
                            StepHeader("Wi-Fi Network", "Connect using system Wi-Fi or skip for later.")
                            ChoiceRow("Open Android Wi-Fi Panel", profile.wifiNetwork == "System Wi-Fi") {
                                profile = profile.copy(wifiNetwork = "System Wi-Fi")
                                onOpenWifiSettings()
                            }
                            listOf("Luminous Fiber 5G", "Studio Glass", "Aurora Mesh", "Guest Lounge")
                                .forEach { net ->
                                    ChoiceRow(net, profile.wifiNetwork == net) {
                                        profile = profile.copy(wifiNetwork = net)
                                    }
                                }
                        }
                        4 -> {
                            StepHeader("Cellular & SIM", "Configure eSIM/SIM or continue with Wi-Fi only.")
                            ChoiceRow("Configure Mobile Network / eSIM", profile.simMode == "system_sim") {
                                profile = profile.copy(simMode = "system_sim")
                                onOpenMobileSettings()
                            }
                            ChoiceRow("Set Up eSIM", profile.simMode == "esim") {
                                profile = profile.copy(simMode = "esim")
                            }
                            ChoiceRow("Physical SIM Card", profile.simMode == "physical") {
                                profile = profile.copy(simMode = "physical")
                            }
                            ChoiceRow("Set Up Later (Wi-Fi Only)", profile.simMode == "none") {
                                profile = profile.copy(simMode = "none")
                            }
                        }
                        5 -> {
                            StepHeader("Date, Time & Preferences", "Configure clock format and defaults.")
                            ChoiceRow("Open System Date & Time Settings", false) {
                                onOpenDateTimeSettings()
                            }
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text("Set Automatically", color = Color(0xFF0F172A), fontSize = 15.sp)
                                Switch(
                                    checked = profile.autoDateTime,
                                    onCheckedChange = { profile = profile.copy(autoDateTime = it) },
                                )
                            }
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text("24-Hour Time", color = Color(0xFF0F172A), fontSize = 15.sp)
                                Switch(
                                    checked = profile.use24Hour,
                                    onCheckedChange = { profile = profile.copy(use24Hour = it) },
                                )
                            }
                        }
                        6 -> {
                            StepHeader(
                                "LUMINOUS Account",
                                "Completely optional. Skip to continue with a local Guest Profile.",
                            )
                            OutlinedTextField(
                                value = profile.accountEmail,
                                onValueChange = {
                                    profile = profile.copy(
                                        accountEmail = it,
                                        isGuest = it.isBlank(),
                                    )
                                },
                                label = { Text("Email (optional)") },
                                modifier = Modifier.fillMaxWidth(),
                            )
                            ChoiceRow("Continue with Local Guest Profile", profile.isGuest) {
                                profile = profile.copy(accountEmail = "", isGuest = true)
                                advance()
                            }
                        }
                        else -> {
                            val name = "${profile.firstName} ${profile.lastName}".trim()
                                .ifBlank { "Guest Profile" }
                            StepHeader("You're All Set", "Preferences are saved locally on this device.")
                            ChoiceRow("Profile: $name", true) {}
                            ChoiceRow("Language: ${profile.language}", true) {}
                            ChoiceRow("Region: ${profile.region}", true) {}
                            ChoiceRow("Wi-Fi: ${profile.wifiNetwork ?: "Skipped"}", true) {}
                            ChoiceRow("SIM: ${profile.simMode}", true) {}
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                if (step > 0) {
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color(0x180F172A))
                            .clickable { step-- }
                            .padding(horizontal = 22.dp, vertical = 14.dp),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text("Back", fontWeight = FontWeight.SemiBold, color = Color(0xFF0F172A))
                    }
                }
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0xFF007AFF))
                        .clickable { advance() }
                        .padding(vertical = 14.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = if (step < TOTAL_STEPS - 1) "Continue" else "Get Started",
                        fontWeight = FontWeight.SemiBold,
                        color = Color.White,
                    )
                }
            }
        }
    }
}

@Composable
private fun StepHeader(title: String, subtitle: String) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(
            text = title,
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold,
            letterSpacing = (-0.5).sp,
            color = Color(0xFF0F172A),
        )
        Text(
            text = subtitle,
            fontSize = 13.sp,
            color = Color(0xFF475569),
        )
        Spacer(modifier = Modifier.height(4.dp))
    }
}

@Composable
private fun ChoiceRow(label: String, selected: Boolean, onClick: () -> Unit) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(Color.White.copy(alpha = if (selected) 0.88f else 0.62f))
            .border(
                width = if (selected) 1.5.dp else 1.dp,
                color = if (selected) Color(0xFF007AFF) else Color.White,
                shape = RoundedCornerShape(16.dp),
            )
            .clickable { onClick() }
            .padding(horizontal = 16.dp, vertical = 14.dp),
    ) {
        Text(
            text = label,
            fontSize = 14.sp,
            fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
            color = Color(0xFF0F172A),
        )
    }
}
