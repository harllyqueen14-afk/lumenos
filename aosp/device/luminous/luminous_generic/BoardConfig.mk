#
# LUMINOUS OS — Dedicated Generic BoardConfig (Android 15 AOSP / Treble GKI)
#
# Loaded automatically for all products declaring PRODUCT_DEVICE := luminous_generic:
#   luminous_arm64, luminous_gsi_arm64, luminous_x86_64
#
# When porting to a physical phone, place hardware-specific kernel/vendor/HAL
# settings inside device/<oem>/<codename>/BoardConfig.mk instead of modifying this file.
#

ifeq ($(TARGET_PRODUCT),luminous_x86_64)
TARGET_ARCH := x86_64
TARGET_ARCH_VARIANT := x86_64
TARGET_CPU_ABI := x86_64
else
TARGET_ARCH := arm64
TARGET_ARCH_VARIANT := armv8-a
TARGET_CPU_ABI := arm64-v8a
TARGET_CPU_VARIANT := generic
endif

# Android 15 Generic Kernel Image (GKI) & Dynamic Partitions
BOARD_USES_GENERIC_KERNEL_IMAGE := true
BOARD_BUILD_SYSTEM_ROOT_IMAGE := false
BOARD_USES_METADATA_PARTITION := true

# Logical partition filesystems
TARGET_USERIMAGES_USE_EXT4 := true
TARGET_USERIMAGES_USE_F2FS := true
BOARD_SYSTEMIMAGE_FILE_SYSTEM_TYPE := ext4
BOARD_SYSTEM_EXTIMAGE_FILE_SYSTEM_TYPE := ext4
BOARD_PRODUCTIMAGE_FILE_SYSTEM_TYPE := ext4

# System-ext & Product dedicated partition flags
BOARD_USES_SYSTEM_EXTIMAGE := true
TARGET_COPY_OUT_PRODUCT := product
TARGET_COPY_OUT_SYSTEM_EXT := system_ext

# Project Treble / VNDK compliance
PRODUCT_FULL_TREBLE_OVERRIDE := true
BOARD_VNDK_VERSION := current

# System-ext private SELinux policies (compatible with Treble GSI PRODUCT_RESTRICT_VENDOR_FILES := all)
SYSTEM_EXT_PRIVATE_SEPOLICY_DIRS += device/luminous/luminous_generic/sepolicy/private
