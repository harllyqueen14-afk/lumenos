pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\.android.*")
                includeGroupByRegex("com\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "LumenOS"

// Milestone 1 — Foundation
include(":app")
include(":core")
include(":theme")
include(":designsystem")

// Milestone 2 — Home Screen & Launcher
include(":feature:launcher")

// Milestone 3 — Notification Center & Control Center
include(":feature:notifications")
include(":feature:controlcenter")

// Milestone 4 — Dynamic Island
include(":feature:dynamicisland")

// Milestone 5 — Settings & Ambient Lock Screen Companion
include(":feature:settings")
include(":feature:lockscreen")

// Milestone 6 — Smart Widgets & Folders
include(":feature:widgets")

// Milestone 7 — System Integration, Motion Engine & UsageStats Recents Bridge
include(":systemintegration")
