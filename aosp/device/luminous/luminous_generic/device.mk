#
# LUMINOUS OS — Generic Device Configuration (Android 15 AOSP)
# Separates generic OS layers from device-specific HALs & kernel drivers.
#

PRODUCT_SOONG_NAMESPACES += \
    vendor/luminous \
    device/luminous/luminous_generic

PRODUCT_USE_DYNAMIC_PARTITIONS := true
PRODUCT_SHIPPING_API_LEVEL := 35

# Hardware-accelerated background blur & UI rendering defaults for Liquid Glass
PRODUCT_PRODUCT_PROPERTIES += \
    ro.surface_flinger.supports_background_blur=1 \
    ro.sf.blurs_are_expensive=0 \
    persist.sys.ui.hw=true

# Inherit modular LUMINOUS OS platform layer (apps, static RRO overlays, permissions, bootanimation)
$(call inherit-product, vendor/luminous/config/luminous_os.mk)
