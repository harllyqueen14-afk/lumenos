#
# LUMINOUS OS — Generic x86_64 Emulator / Cuttlefish Target (Android 15 AOSP)
# Lunch example: lunch luminous_x86_64-ap3a-userdebug
#

$(call inherit-product, $(SRC_TARGET_DIR)/product/core_64_bit_only.mk)
$(call inherit-product, $(SRC_TARGET_DIR)/product/aosp_x86_64.mk)
$(call inherit-product, device/luminous/luminous_generic/device.mk)

PRODUCT_NAME := luminous_x86_64
PRODUCT_DEVICE := luminous_generic
PRODUCT_BRAND := LUMINOUS
PRODUCT_MODEL := LUMINOUS OS Emulator x86_64
PRODUCT_MANUFACTURER := LUMINOUS
