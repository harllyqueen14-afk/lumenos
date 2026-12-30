package com.liquidos.core

/**
 * Classifies every LIQUID OS capability by its real Android security boundary.
 * Ensures the architecture never assumes root access or protected system privileges.
 */
enum class CapabilityTier(
    val label: String,
    val summary: String,
) {
    /** Standard Android SDK APIs available to ordinary Play-distributed apps. */
    TIER_A_STANDARD(
        label = "Standard App API",
        summary = "Works on any Android device with no special user grant.",
    ),

    /** Special runtime approval, Notification Access, Accessibility, or Overlay grants. */
    TIER_B_SPECIAL_PERMISSION(
        label = "Special Permission",
        summary = "Requires explicit user approval in Android system settings.",
    ),

    /** Requires AOSP platform signature, privileged system partition, or custom ROM. */
    TIER_C_PRIVILEGED_ROM(
        label = "Privileged / AOSP Only",
        summary = "Cannot be replaced by an ordinary app; requires an alternative implementation or custom ROM.",
    ),
}

/**
 * Declarative descriptor for a system module and its non-root feasibility.
 */
data class ModuleCapability(
    val moduleName: String,
    val tier: CapabilityTier,
    val apiRequirement: String,
    val nonRootAlternative: String? = null,
)
