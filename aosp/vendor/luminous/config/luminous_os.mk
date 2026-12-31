#
# LUMINOUS OS — Master Vendor OS Configuration (Android 15+ Modular Architecture)
#
# Any device tree (generic or OEM phone) inherits ONLY this file to bundle LUMINOUS OS:
#   $(call inherit-product, vendor/luminous/config/luminous_os.mk)
#

LUMINOUS_VERSION_MAJOR := 1
LUMINOUS_VERSION_MINOR := 0
LUMINOUS_TARGET_ANDROID_API := 35
LUMINOUS_BUILD_CHANNEL := aosp15

# Keep vendor/luminous Soong modules visible across all inheriting device trees
PRODUCT_SOONG_NAMESPACES += vendor/luminous

# Include modular package and property definitions
$(call inherit-product, vendor/luminous/config/luminous_packages.mk)
$(call inherit-product, vendor/luminous/config/luminous_props.mk)
