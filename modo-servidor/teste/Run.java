// Starts the server of the host app over a folder, on the computer, for the tests. Usage: Run <folder> ; prints the port.
import br.com.solverone.bolinho.host.HostServer;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

public class Run {
  static void walk(File dir, String url, Map<String, Long> out) {
    for (File f : dir.listFiles()) { if (f.isDirectory()) walk(f, url + "/" + f.getName(), out); else out.put(url + "/" + f.getName(), f.length()); }
  }
  public static void main(String[] a) throws Exception {
    final File root = new File(a[0]);
    Map<String, Long> files = new HashMap<String, Long>();
    walk(root, "", files);
    HostServer s = new HostServer(files, new HostServer.Source() { public InputStream open(String url) throws java.io.IOException { return new FileInputStream(new File(root, url)); } });
    System.out.println("PORT " + s.start(0));
    System.in.read();
    s.stop();
    System.exit(0);
  }
}
