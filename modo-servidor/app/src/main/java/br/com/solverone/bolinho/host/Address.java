package br.com.solverone.bolinho.host;

/** Chooses the address the guests open. Plain Java, tested on a computer. Spec: docs/specs/modo-servidor.md, RN-11. */
public final class Address {
  private Address() { }

  // never the line of the phone company, a VPN or the phone talking to itself
  private static final String[] NEVER = { "lo", "rmnet", "ccmni", "pdp", "ppp", "wwan", "tun", "v4-", "clat", "dummy", "ipsec", "r_rmnet", "rev_rmnet", "usb_rmnet", "seth", "sipa" };
  // the names phones give to the network they offer
  private static final String[] OFFERED = { "ap", "swlan", "softap", "wlan1", "wlan2" };

  private static boolean starts(String name, String[] list) { for (String p : list) if (name.startsWith(p)) return true; return false; }

  private static boolean local(String ip) {
    if (ip.startsWith("192.168.") || ip.startsWith("10.")) return true;
    if (!ip.startsWith("172.")) return false;
    int second = Integer.parseInt(ip.split("\\.")[1]);
    return second >= 16 && second <= 31;
  }

  /** The address that was not there before the network of the app opened, or null while it has not appeared. */
  public static String fresh(String[] before, String[] after) { String[] f = find(before, after); return f[0]; }
  /** One in a network this phone offers, or null: never the network of the house, which is another one. */
  public static String own(String[] before, String[] after) { String[] f = find(before, after); return f[0] != null ? f[0] : f[1]; }
  /** before, after: "interface=address" before and after the network of the app was opened. Null when there is none. */
  public static String pick(String[] before, String[] after) { String[] f = find(before, after); return f[0] != null ? f[0] : f[1] != null ? f[1] : f[2]; }

  // new, offered, any other local one
  private static String[] find(String[] before, String[] after) {
    String fresh = null, offered = null, any = null;
    boolean freshOffered = false;
    for (String entry : after) {
      int i = entry.indexOf('=');
      String name = entry.substring(0, i), ip = entry.substring(i + 1);
      if (starts(name, NEVER) || !local(ip)) continue;
      boolean old = false;
      for (String b : before) if (b.equals(entry)) old = true;
      // several new ones at once: the one of a network that phones offer goes first
      if (!old && (fresh == null || (starts(name, OFFERED) && !freshOffered))) { fresh = ip; freshOffered = starts(name, OFFERED); }
      if (starts(name, OFFERED)) { if (offered == null) offered = ip; } else if (any == null) any = ip;
    }
    return new String[] { fresh, offered, any };
  }
}
