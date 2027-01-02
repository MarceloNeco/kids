package br.com.solverone.bolinho.host;

/** Chooses the address the guests open. Plain Java, tested on a computer. Spec: docs/specs/modo-servidor.md, RN-11. */
public final class Address {
  private Address() { }

  // never the line of the phone company, a VPN or the phone talking to itself
  private static final String[] NEVER = { "lo", "rmnet", "ccmni", "pdp", "ppp", "wwan", "tun", "v4-", "clat", "dummy", "ipsec", "r_rmnet", "rev_rmnet" };
  // the names phones give to the network they offer
  private static final String[] OFFERED = { "ap", "swlan", "softap", "wlan1", "wlan2" };

  private static boolean starts(String name, String[] list) { for (String p : list) if (name.startsWith(p)) return true; return false; }

  private static boolean local(String ip) {
    if (ip.startsWith("192.168.") || ip.startsWith("10.")) return true;
    if (!ip.startsWith("172.")) return false;
    int second = Integer.parseInt(ip.split("\\.")[1]);
    return second >= 16 && second <= 31;
  }

  /** before, after: "interface=address" before and after the network of the app was opened. Null when there is none. */
  public static String pick(String[] before, String[] after) {
    String offered = null, any = null;
    for (String entry : after) {
      int i = entry.indexOf('=');
      String name = entry.substring(0, i), ip = entry.substring(i + 1);
      if (starts(name, NEVER) || !local(ip)) continue;
      boolean old = false;
      for (String b : before) if (b.equals(entry)) old = true;
      if (!old) return ip;
      if (starts(name, OFFERED)) { if (offered == null) offered = ip; } else if (any == null) any = ip;
    }
    return offered != null ? offered : any;
  }
}
