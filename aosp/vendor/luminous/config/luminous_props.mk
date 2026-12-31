#
# LUMINOUS OS — System & Product Properties (Android 15)
#

PRODUCT_SYSTEM_EXT_PROPERTIES += \
    ro.luminous.os.name=LUMINOUS \
    ro.luminous.os.version=$(LUMINOUS_VERSION_MAJOR).$(LUMINOUS_VERSION_MINOR) \
    ro.luminous.os.api=$(LUMINOUS_TARGET_ANDROID_API) \
    ro.luminous.os.channel=$(LUMINOUS_BUILD_CHANNEL) \
    ro.setupwizard.mode=OPTIONAL \
    persist.sys.luminous.primary_shell=1 \
    persist.sys.luminous.motion_feel=fluid

PRODUCT_PRODUCT_PROPERTIES += \
    debug.renderengine.graphite=true
