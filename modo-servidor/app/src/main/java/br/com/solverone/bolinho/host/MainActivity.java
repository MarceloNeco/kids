package br.com.solverone.bolinho.host;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import org.json.JSONException;
import org.json.JSONObject;

/** The only screen: a page inside the app (assets/host). It opens nothing from outside, so the page may talk to the app. */
public class MainActivity extends Activity {
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    remember();
    WebView w = new WebView(this);
    w.setBackgroundColor(Color.rgb(13, 11, 30));
    w.getSettings().setJavaScriptEnabled(true);
    w.addJavascriptInterface(new Host(), "Host");
    setContentView(w);
    w.loadUrl("file:///android_asset/host/index.html");
  }

  /** Keeps the last error that closed the app, and shows it when the app opens again (RN-14). */
  private void remember() {
    final SharedPreferences kept = getSharedPreferences("host", MODE_PRIVATE);
    if (kept.contains("crash")) { HostService.detail = kept.getString("crash", ""); HostService.error = "server"; HostService.step = "error"; kept.edit().remove("crash").apply(); }
    final Thread.UncaughtExceptionHandler before = Thread.getDefaultUncaughtExceptionHandler();
    Thread.setDefaultUncaughtExceptionHandler(new Thread.UncaughtExceptionHandler() {
      @Override public void uncaughtException(Thread t, Throwable e) {
        StringBuilder s = new StringBuilder("Android ").append(Build.VERSION.RELEASE).append(' ').append(Build.MODEL).append(" | ").append(e);
        for (int i = 0; i < Math.min(5, e.getStackTrace().length); i++) s.append(" | ").append(e.getStackTrace()[i]);
        kept.edit().putString("crash", s.toString()).commit();
        before.uncaughtException(t, e);
      }
    });
  }

  private String needed() { return Build.VERSION.SDK_INT >= 33 ? Manifest.permission.NEARBY_WIFI_DEVICES : Manifest.permission.ACCESS_FINE_LOCATION; }

  private void begin() {
    if (checkSelfPermission(needed()) != PackageManager.PERMISSION_GRANTED) {
      requestPermissions(Build.VERSION.SDK_INT >= 33 ? new String[] { needed(), Manifest.permission.POST_NOTIFICATIONS }
        : new String[] { needed(), Manifest.permission.ACCESS_COARSE_LOCATION }, 1);
    } else startForegroundService(new Intent(this, HostService.class));
  }

  @Override public void onRequestPermissionsResult(int code, String[] asked, int[] said) {
    if (checkSelfPermission(needed()) == PackageManager.PERMISSION_GRANTED) startForegroundService(new Intent(this, HostService.class));
    else { HostService.error = "permission"; HostService.step = "error"; }
  }

  private final class Host {
    @JavascriptInterface public String state() {
      try {
        return new JSONObject().put("step", HostService.step).put("error", HostService.error).put("detail", HostService.detail).put("name", HostService.name).put("password", HostService.password).put("address", HostService.address)
          .put("battery", ((BatteryManager) getSystemService(Context.BATTERY_SERVICE)).getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)).toString();
      } catch (JSONException e) { return "{}"; }
    }
    @JavascriptInterface public void start() { runOnUiThread(new Runnable() { public void run() { begin(); } }); }
    @JavascriptInterface public void stop() { startService(new Intent(MainActivity.this, HostService.class).setAction(HostService.STOP)); }
    /** The owner of the phone plays too, in the browser, at the same address as the guests. */
    @JavascriptInterface public void play() { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(HostService.address + "kids/"))); }
  }
}
