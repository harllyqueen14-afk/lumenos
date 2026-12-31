#
# LUMINOUS OS — Generic ARM64 Target (Android 15 AOSP)
# Lunch example: lunch luminous_arm64-ap3a-userdebug
#

$(call inherit-product, $(SRC_TARGET_DIR)/product/core_64_bit_only.mk)
$(call inherit-product, $(SRC_TARGET_DIR)/product/full_base_telephony.mk)
$(call inherit-product, device/luminous/luminous_generic/device.mk)

PRODUCT_NAME := luminous_arm64
PRODUCT_DEVICE := luminous_generic
PRODUCT_BRAND := LUMINOUS
PRODUCT_MODEL := LUMINOUS OS ARM64
PRODUCT_MANUFACTURER := LUMINOUS
