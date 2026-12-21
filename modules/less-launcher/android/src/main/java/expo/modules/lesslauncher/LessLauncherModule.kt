package expo.modules.lesslauncher

import android.app.role.RoleManager
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.os.Build
import android.provider.AlarmClock
import android.provider.CalendarContract
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class LessLauncherModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("LessLauncher")

    AsyncFunction("getInstalledApps") {
      val context = appContext.reactContext ?: return@AsyncFunction emptyList<Map<String, Any>>()
      val pm = context.packageManager
      val selfPackage = context.packageName

      val intent = Intent(Intent.ACTION_MAIN).apply {
        addCategory(Intent.CATEGORY_LAUNCHER)
      }

      val resolveInfos = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        pm.queryIntentActivities(intent, PackageManager.ResolveInfoFlags.of(0L))
      } else {
        @Suppress("DEPRECATION")
        pm.queryIntentActivities(intent, 0)
      }

      val seen = mutableSetOf<String>()
      val apps = mutableListOf<Map<String, Any>>()

      for (info in resolveInfos) {
        val pkg = info.activityInfo.packageName ?: continue
        if (pkg == selfPackage || !seen.add(pkg)) continue

        val label = info.loadLabel(pm)?.toString()?.trim().orEmpty().ifEmpty { pkg }
        val appFlags = info.activityInfo.applicationInfo.flags
        val isSystemApp = (appFlags and ApplicationInfo.FLAG_SYSTEM) != 0

        apps.add(
          mapOf(
            "packageName" to pkg,
            "label" to label,
            "isSystemApp" to isSystemApp
          )
        )
      }

      apps.sortBy { (it["label"] as String).lowercase() }
      return@AsyncFunction apps
    }

    AsyncFunction("launchApp") { packageName: String ->
      val context = appContext.reactContext ?: return@AsyncFunction false
      val pm = context.packageManager
      val launchIntent = pm.getLaunchIntentForPackage(packageName) ?: return@AsyncFunction false
      launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED)
      return@AsyncFunction try {
        context.startActivity(launchIntent)
        true
      } catch (_: Exception) {
        false
      }
    }

    AsyncFunction("isDefaultLauncher") {
      val context = appContext.reactContext ?: return@AsyncFunction false
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        val roleManager = context.getSystemService(Context.ROLE_SERVICE) as? RoleManager
        return@AsyncFunction roleManager?.isRoleHeld(RoleManager.ROLE_HOME) == true
      }

      val homeIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
      val resolveInfo = context.packageManager.resolveActivity(
        homeIntent,
        PackageManager.MATCH_DEFAULT_ONLY
      )
      return@AsyncFunction resolveInfo?.activityInfo?.packageName == context.packageName
    }

    AsyncFunction("requestDefaultLauncher") {
      val activity = appContext.currentActivity ?: return@AsyncFunction false
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        val roleManager = activity.getSystemService(Context.ROLE_SERVICE) as? RoleManager
          ?: return@AsyncFunction false
        if (!roleManager.isRoleAvailable(RoleManager.ROLE_HOME)) {
          return@AsyncFunction false
        }
        if (roleManager.isRoleHeld(RoleManager.ROLE_HOME)) {
          return@AsyncFunction true
        }
        val intent = roleManager.createRequestRoleIntent(RoleManager.ROLE_HOME)
        activity.startActivityForResult(intent, REQUEST_ROLE_HOME)
        return@AsyncFunction true
      }

      val intent = Intent(Intent.ACTION_MAIN).apply {
        addCategory(Intent.CATEGORY_HOME)
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      activity.startActivity(Intent.createChooser(intent, "Choose default launcher"))
      return@AsyncFunction true
    }

    AsyncFunction("openAppInfo") { packageName: String ->
      val context = appContext.reactContext ?: return@AsyncFunction false
      val intent = Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
        data = android.net.Uri.fromParts("package", packageName, null)
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      return@AsyncFunction try {
        context.startActivity(intent)
        true
      } catch (_: Exception) {
        false
      }
    }

    AsyncFunction("openClock") {
      val context = appContext.reactContext ?: return@AsyncFunction false
      val intent = Intent(AlarmClock.ACTION_SHOW_ALARMS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      return@AsyncFunction try {
        context.startActivity(intent)
        true
      } catch (_: Exception) {
        false
      }
    }

    AsyncFunction("openCalendar") {
      val context = appContext.reactContext ?: return@AsyncFunction false
      val intent = Intent(Intent.ACTION_VIEW).apply {
        data = CalendarContract.CONTENT_URI.buildUpon().appendPath("time").build()
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      return@AsyncFunction try {
        context.startActivity(intent)
        true
      } catch (_: Exception) {
        false
      }
    }
  }

  companion object {
    private const val REQUEST_ROLE_HOME = 4101
  }
}
