#
# LUMINOUS OS — System Packages, Overlays, Permissions & Media
#

# Core privileged LUMINOUS OS shell (Home, SetupWizard, Control Center, Lock Companion, Notifications)
PRODUCT_PACKAGES += \
    LuminousSystemShell \
    LuminousSettingsProvider \
    LuminousCompanionBridge

# System permissions & sysconfig allowlists (required by Android 15 privapp enforcement)
PRODUCT_PACKAGES += \
    privapp-permissions-luminous.xml \
    luminous-sysconfig.xml

# Runtime Resource Overlays (RRO) for Framework, SystemUI, and Settings
PRODUCT_PACKAGES += \
    LuminousFrameworkOverlay \
    LuminousSystemUIOverlay \
    LuminousSettingsOverlay

# Official LUMINOUS pure-black optical prism bootanimation (/product/media/bootanimation.zip)
PRODUCT_PACKAGES += \
    luminous_bootanimation

# Exclude stock AOSP provisioning / Launcher3 so LUMINOUS boots cleanly as primary OS shell
# (Enforced via Soong `overrides` in LuminousSystemShell/Android.bp)
