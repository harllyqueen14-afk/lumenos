#
# LUMINOUS OS — Generic Device & GSI Product Declarations (Android 15 AOSP)
#

PRODUCT_MAKEFILES := \
    $(LOCAL_DIR)/luminous_arm64.mk \
    $(LOCAL_DIR)/luminous_gsi_arm64.mk \
    $(LOCAL_DIR)/luminous_x86_64.mk

COMMON_LUNCH_CHOICES := \
    luminous_arm64-ap3a-userdebug \
    luminous_gsi_arm64-ap3a-userdebug \
    luminous_x86_64-ap3a-userdebug
