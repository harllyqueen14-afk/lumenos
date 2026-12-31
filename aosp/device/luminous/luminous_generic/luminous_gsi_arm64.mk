#
# LUMINOUS OS — Project Treble Generic System Image (GSI) ARM64 (Android 15 AOSP)
# Lunch example: lunch luminous_gsi_arm64-ap3a-userdebug
#

$(call inherit-product, $(SRC_TARGET_DIR)/product/core_64_bit_only.mk)
$(call inherit-product, $(SRC_TARGET_DIR)/product/gsi_arm64.mk)
$(call inherit-product, device/luminous/luminous_generic/device.mk)

PRODUCT_NAME := luminous_gsi_arm64
PRODUCT_DEVICE := luminous_generic
PRODUCT_BRAND := LUMINOUS
PRODUCT_MODEL := LUMINOUS OS Treble GSI
PRODUCT_MANUFACTURER := LUMINOUS

# GSI builds must keep vendor partition free of system-side files
PRODUCT_RESTRICT_VENDOR_FILES := all
