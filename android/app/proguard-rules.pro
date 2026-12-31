# R8 rules for LUMINOUS System Shell (aospSystem and standard release builds)
-keep class com.liquidos.app.MainActivity { *; }
-keep class com.liquidos.app.system.SetupWizardActivity { *; }
-keep class com.liquidos.app.system.LuminousBootReceiver { *; }
-keep class com.liquidos.app.system.LuminousDeviceAdminReceiver { *; }
-keep class com.liquidos.feature.notifications.service.LiquidNotificationListenerService { *; }
-keepclassmembers class android.content.pm.ApplicationInfo {
    public int privateFlags;
}
