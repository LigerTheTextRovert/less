package expo.modules.lessusage

import android.app.AppOpsManager
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Process
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class LessUsageModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("LessUsage")

    AsyncFunction("hasUsagePermission") {
      val context = appContext.reactContext ?: return@AsyncFunction false
      return@AsyncFunction checkUsagePermission(context)
    }

    AsyncFunction("openUsageSettings") {
      val context = appContext.reactContext ?: return@AsyncFunction false
      val targeted = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).apply {
        data = Uri.fromParts("package", context.packageName, null)
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      val fallback = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      return@AsyncFunction try {
        context.startActivity(targeted)
        true
      } catch (_: Exception) {
        try {
          context.startActivity(fallback)
          true
        } catch (_: Exception) {
          false
        }
      }
    }

    AsyncFunction("getUsageStats") { startMs: Double, endMs: Double ->
      val context = appContext.reactContext ?: return@AsyncFunction emptyList<Map<String, Any>>()
      if (!checkUsagePermission(context)) {
        return@AsyncFunction emptyList<Map<String, Any>>()
      }

      val usageStatsManager = context.getSystemService(Context.USAGE_STATS_SERVICE) as? UsageStatsManager
        ?: return@AsyncFunction emptyList<Map<String, Any>>()

      val selfPackage = context.packageName
      val stats = usageStatsManager.queryUsageStats(
        UsageStatsManager.INTERVAL_DAILY,
        startMs.toLong(),
        endMs.toLong()
      ) ?: return@AsyncFunction emptyList<Map<String, Any>>()

      val totals = mutableMapOf<String, Long>()
      val lastUsed = mutableMapOf<String, Long>()

      for (entry in stats) {
        val pkg = entry.packageName ?: continue
        if (pkg == selfPackage) continue
        val fg = entry.totalTimeInForeground
        if (fg <= 0L) continue

        totals[pkg] = (totals[pkg] ?: 0L) + fg
        val prevLast = lastUsed[pkg] ?: 0L
        if (entry.lastTimeUsed > prevLast) {
          lastUsed[pkg] = entry.lastTimeUsed
        }
      }

      return@AsyncFunction totals.entries
        .sortedByDescending { it.value }
        .map { (pkg, totalMs) ->
          mapOf(
            "packageName" to pkg,
            "totalTimeInForegroundMs" to totalMs.toDouble(),
            "lastTimeUsedMs" to (lastUsed[pkg] ?: 0L).toDouble()
          )
        }
    }
  }

  private fun checkUsagePermission(context: Context): Boolean {
    val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as? AppOpsManager ?: return false
    val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      appOps.unsafeCheckOpNoThrow(
        AppOpsManager.OPSTR_GET_USAGE_STATS,
        Process.myUid(),
        context.packageName
      )
    } else {
      @Suppress("DEPRECATION")
      appOps.checkOpNoThrow(
        AppOpsManager.OPSTR_GET_USAGE_STATS,
        Process.myUid(),
        context.packageName
      )
    }
    return mode == AppOpsManager.MODE_ALLOWED
  }
}
