// Prints the address the host app would choose. Usage: PickAddress <before> <after>, each "name=address,name=address" (or -).
import br.com.solverone.bolinho.host.Address;
public class PickAddress {
  static String[] list(String s) { return s.equals("-") ? new String[0] : s.split(","); }
  public static void main(String[] a) { for (int i = 0; i + 1 < a.length; i += 2) System.out.println(Address.pick(list(a[i]), list(a[i + 1])) + " " + Address.own(list(a[i]), list(a[i + 1])) + " " + Address.fresh(list(a[i]), list(a[i + 1]))); }
}
