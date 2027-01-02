package br.com.solverone.bolinho.host;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.drawable.Icon;
import android.net.wifi.SoftApConfiguration;
import android.net.wifi.WifiConfiguration;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Keeps the network and the server on while the phone rests (a foreground service, with the fixed notice of Android).
 * The screen only reads the fields below. Spec: docs/specs/modo-servidor.md, RN-4, RN-5, RN-7, RN-11.
 */
public class HostService extends Service {
  static final String STOP = "stop";
  // off | starting | on | error
  static volatile String step = "off", error = "", detail = "", name = "", password = "", address = "";
  static volatile int port = 0;

  private final Handler main = new Handler(Looper.getMainLooper());
  private HostServer server;
  private WifiManager.LocalOnlyHotspotReservation network;
  private PowerManager.WakeLock awake;
  private WifiManager.WifiLock wifiAwake;
  private boolean ended;

  @Override public IBinder onBind(Intent i) { return null; }

  @Override public int onStartCommand(Intent i, int flags, int id) {
    if (i != null && STOP.equals(i.getAction())) { end("off", ""); return START_NOT_STICKY; }
    if (step.equals("starting") || step.equals("on")) return START_NOT_STICKY;
    ended = false;
    step = "starting"; error = ""; detail = ""; name = ""; password = ""; address = "";
    notice();
    try { openServer(); } catch (IOException e) { why(e.toString()); end("error", "server"); return START_NOT_STICKY; }
    openNetwork();
    return START_NOT_STICKY;
  }

  private void notice() {
    NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
    nm.createNotificationChannel(new NotificationChannel("host", getString(R.string.app_name), NotificationManager.IMPORTANCE_LOW));
    PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
    PendingIntent stop = PendingIntent.getService(this, 1, new Intent(this, HostService.class).setAction(STOP), PendingIntent.FLAG_IMMUTABLE);
    Notification n = new Notification.Builder(this, "host").setSmallIcon(R.drawable.notice).setContentTitle(getString(R.string.app_name)).setContentText(getString(R.string.running))
      .setContentIntent(open).setOngoing(true).addAction(new Notification.Action.Builder(Icon.createWithResource(this, R.drawable.notice), getString(R.string.stop), stop).build()).build();
    if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE); else startForeground(1, n);
  }

  private void openServer() throws IOException {
    Map<String, Long> files = new HashMap<String, Long>();
    BufferedReader r = new BufferedReader(new InputStreamReader(getAssets().open("files.txt"), "UTF-8"));
    try { String l; while ((l = r.readLine()) != null) { int i = l.indexOf(' '); files.put(l.substring(i + 1), Long.parseLong(l.substring(0, i))); } } finally { r.close(); }
    server = new HostServer(files, new HostServer.Source() { public InputStream open(String url) throws IOException { return getAssets().open("www" + url); } });
    // the same number every time, so that a guest who comes back finds it; another only when it is taken
    try { port = server.start(8080); } catch (IOException taken) { port = server.start(0); }
    awake = ((PowerManager) getSystemService(Context.POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "bolinho:host");
    awake.acquire();
    wifiAwake = wifi().createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "bolinho:host");
    wifiAwake.acquire();
  }

  private WifiManager wifi() { return (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE); }

  private void openNetwork() {
    final String[] before = addresses();
    // some phones never answer
    main.postDelayed(new Runnable() { public void run() { if (!ended && network == null && step.equals("starting")) { why("no answer"); outside(addresses()); } } }, 15000);
    try {
      wifi().startLocalOnlyHotspot(new WifiManager.LocalOnlyHotspotCallback() {
        @Override public void onStarted(WifiManager.LocalOnlyHotspotReservation r) {
          if (ended || !step.equals("starting")) { r.close(); return; }
          network = r;
          credentials(r);
          waitAddress(before, 20);
        }
        @Override public void onStopped() { end("off", ""); }
        // the hotspot of the phone is on, or this phone does not offer one to apps: the network it is in serves
        @Override public void onFailed(int reason) { why("hotspot " + reason); outside(before); }
      }, main);
    } catch (SecurityException e) { why(e.toString()); end("error", "permission");
    } catch (RuntimeException e) { why(e.toString()); outside(before); }
  }

  @SuppressWarnings("deprecation")
  private void credentials(WifiManager.LocalOnlyHotspotReservation r) {
    if (Build.VERSION.SDK_INT >= 30) { SoftApConfiguration c = r.getSoftApConfiguration(); name = text(c.getSsid()); password = text(c.getPassphrase()); }
    else { WifiConfiguration c = r.getWifiConfiguration(); name = text(c.SSID); password = text(c.preSharedKey); }
  }
  private static String text(String s) { return s == null ? "" : s; }

  // the address of the new network takes a moment to appear
  private void waitAddress(final String[] before, final int left) {
    if (ended) return;
    String[] now = addresses();
    String ip = left > 0 ? Address.fresh(before, now) : Address.own(before, now);
    if (ip != null) ready(ip);
    else if (left > 0) main.postDelayed(new Runnable() { public void run() { waitAddress(before, left - 1); } }, 300);
    else { why("no address of its own"); outside(now); }
  }

  /** What went wrong, for a picture of the screen (RN-14). */
  private static void why(String what) {
    StringBuilder b = new StringBuilder(what).append(" | Android ").append(Build.VERSION.RELEASE).append(" | ").append(Build.MANUFACTURER).append(' ').append(Build.MODEL).append(" |");
    for (String a : addresses()) b.append(' ').append(a);
    detail = b.toString();
  }

  private void outside(String[] now) {
    if (ended) return;
    name = ""; password = "";
    String ip = Address.pick(now, now);
    if (ip == null) end("error", "no-network"); else ready(ip);
  }

  private void ready(String ip) { address = "http://" + ip + ":" + port + "/"; step = "on"; }

  private static String[] addresses() {
    List<String> out = new ArrayList<String>();
    try {
      for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
        if (!n.isUp()) continue;
        for (InetAddress a : Collections.list(n.getInetAddresses())) if (a instanceof Inet4Address) out.add(n.getName() + "=" + a.getHostAddress());
      }
    } catch (IOException e) { /* no network at all */ }
    return out.toArray(new String[0]);
  }

  private void end(String how, String why) {
    if (ended) return;
    ended = true;
    step = how; error = why; name = ""; password = ""; address = "";
    if (server != null) server.stop();
    if (network != null) network.close();
    if (awake != null && awake.isHeld()) awake.release();
    if (wifiAwake != null && wifiAwake.isHeld()) wifiAwake.release();
    stopForeground(true);
    stopSelf();
  }

  @Override public void onDestroy() { end("off", ""); super.onDestroy(); }
}
