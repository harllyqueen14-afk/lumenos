package com.liquidos.systemintegration.recents

import android.app.AppOpsManager
import android.app.usage.UsageStats
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.os.Process
import android.provider.Settings

data class RecentUsageEntry(
    val packageName: String,
    val lastTimeUsedMs: Long,
    val totalForegroundMs: Long,
)

/**
 * Tier B non-root bridge using UsageStatsManager to populate an in-launcher
 * Recent Apps switcher when the user grants Usage Access.
 *
 * Note: Replacing the privileged Android system Overview/Recents task carousel
 * remains Tier C (AOSP/custom ROM signature only).
 */
class UsageStatsRecentsBridge(private val context: Context) {

    fun hasUsageAccess(): Boolean {
        val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = appOps.unsafeCheckOpNoThrow(
            AppOpsManager.OPSTR_GET_USAGE_STATS,
            Process.myUid(),
            context.packageName,
        )
        return mode == AppOpsManager.MODE_ALLOWED
    }

    fun createUsageAccessIntent(): Intent =
        Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }

    fun loadRecentPackages(
        windowMs: Long = 24L * 60L * 60L * 1000L,
        limit: Int = 12,
    ): List<RecentUsageEntry> {
        if (!hasUsageAccess()) return emptyList()
        val manager = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
        val end = System.currentTimeMillis()
        val start = end - windowMs

        val stats: List<UsageStats> = manager.queryUsageStats(
            UsageStatsManager.INTERVAL_DAILY,
            start,
            end,
        ).orEmpty()

        return stats
            .filter { it.packageName != context.packageName && it.lastTimeUsed > 0L }
            .groupBy { it.packageName }
            .map { (pkg, entries) ->
                RecentUsageEntry(
                    packageName = pkg,
                    lastTimeUsedMs = entries.maxOf { it.lastTimeUsed },
                    totalForegroundMs = entries.sumOf { it.totalTimeInForeground },
                )
            }
            .sortedByDescending { it.lastTimeUsedMs }
            .take(limit)
    }
}
