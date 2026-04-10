package com.fetchinfonative.nativeinfo

import android.app.ActivityManager
import android.content.Context
import android.os.Build
import android.os.Environment
import android.os.StatFs
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableMap
import com.facebook.react.bridge.Arguments

class NativeDeviceInfoModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "NativeDeviceInfo"

  @ReactMethod
  fun getInfo(promise: Promise) {
    try {
      val map = Arguments.createMap()
      val packageManager = reactContext.packageManager
      val packageName = reactContext.packageName
      val packageInfo = packageManager.getPackageInfo(packageName, 0)
      val appLabel = packageManager.getApplicationLabel(reactContext.applicationInfo).toString()
      val activityManager = reactContext.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
      val memoryInfo = ActivityManager.MemoryInfo()
      activityManager.getMemoryInfo(memoryInfo)
      val dataDir = Environment.getDataDirectory()
      val statFs = StatFs(dataDir.absolutePath)
      val totalBytes = statFs.blockSizeLong * statFs.blockCountLong
      val freeBytes = statFs.blockSizeLong * statFs.availableBlocksLong

      map.putString("model", Build.MODEL)
      map.putString("brand", Build.BRAND)
      map.putString("manufacturer", Build.MANUFACTURER)
      map.putString("deviceType", resolveDeviceType(reactContext))
      map.putString("systemName", "Android")
      map.putString("systemVersion", Build.VERSION.RELEASE)
      map.putString("appName", appLabel)
      map.putString("appVersion", packageInfo.versionName ?: "Unavailable")
      map.putString("buildNumber", packageInfo.longVersionCode.toString())
      map.putString("readableVersion", "${packageInfo.versionName ?: "Unavailable"} (${packageInfo.longVersionCode})")
      val isEmulator = Build.FINGERPRINT.startsWith("generic") ||
        Build.FINGERPRINT.startsWith("unknown") ||
        Build.MODEL.contains("google_sdk", ignoreCase = true) ||
        Build.MODEL.contains("emulator", ignoreCase = true) ||
        Build.MODEL.contains("Android SDK built for x86", ignoreCase = true)
      map.putString("emulator", isEmulator.toString())
      map.putString("abis", Build.SUPPORTED_ABIS.joinToString(", "))
      map.putString("ram", formatBytes(memoryInfo.totalMem))
      map.putString("totalStorage", formatBytes(totalBytes))
      map.putString("freeStorage", formatBytes(freeBytes))
      promise.resolve(map)
    } catch (exception: Exception) {
      promise.reject("NATIVE_DEVICE_INFO_ERROR", exception)
    }
  }

  private fun resolveDeviceType(context: Context): String {
    val smallestWidth = context.resources.configuration.smallestScreenWidthDp
    return if (smallestWidth >= 600) "Tablet" else "Handset"
  }

  private fun formatBytes(value: Long): String {
    if (value <= 0L) return "Unavailable"
    val units = arrayOf("B", "KB", "MB", "GB", "TB")
    var size = value.toDouble()
    var unitIndex = 0
    while (size >= 1024 && unitIndex < units.lastIndex) {
      size /= 1024.0
      unitIndex += 1
    }
    return String.format(
      if (size >= 10 || unitIndex == 0) "%.0f %s" else "%.1f %s",
      size,
      units[unitIndex]
    )
  }
}
