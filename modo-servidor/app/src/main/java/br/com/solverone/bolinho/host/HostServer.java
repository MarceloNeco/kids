package br.com.solverone.bolinho.host;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.EOFException;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URLDecoder;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.SynchronousQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * The small web server of the host phone: gives the games in the package to the guests, and nothing else.
 * Plain Java, no Android here, so the tests run it on a computer. Only addresses of the list exist (an address is never turned
 * into a path of the phone), only GET and HEAD. And the rooms: what one guest sends goes to the others of the same room, nothing is
 * kept. Spec: docs/specs/modo-servidor.md, RN-5, RN-13.
 */
public final class HostServer {
  public interface Source { InputStream open(String url) throws IOException; }

  private static final int MAX_HEAD = 16 * 1024, MAX_BODY = 1024 * 1024, LINES = 240, IDLE_MS = 20000, WAITING = 600;
  private static final byte[] LEAVE = new byte[0];
  private static final Pattern ROOM = Pattern.compile("^(GET|POST) /room/([A-Za-z0-9_-]{1,80})(?:\\?id=([A-Za-z0-9]{1,20}))? HTTP/1\\.");
  private static final Map<String, String> TYPES = new HashMap<String, String>();
  static {
    String[] t = { "html", "text/html; charset=utf-8", "js", "text/javascript; charset=utf-8", "mjs", "text/javascript; charset=utf-8", "css", "text/css; charset=utf-8",
      "json", "application/json", "webmanifest", "application/manifest+json", "svg", "image/svg+xml", "png", "image/png", "jpg", "image/jpeg", "webp", "image/webp",
      "woff2", "font/woff2", "mp3", "audio/mpeg", "wav", "audio/wav", "glb", "model/gltf-binary", "wasm", "application/wasm" };
    for (int i = 0; i < t.length; i += 2) TYPES.put(t[i], t[i + 1]);
  }

  private final Map<String, Long> files;
  private final Source source;
  private final ThreadPoolExecutor guests = new ThreadPoolExecutor(0, LINES, 10, TimeUnit.SECONDS, new SynchronousQueue<Runnable>());
  private final ConcurrentHashMap<String, CopyOnWriteArrayList<Listener>> rooms = new ConcurrentHashMap<String, CopyOnWriteArrayList<Listener>>();
  private ServerSocket door;

  /** One guest in one room, with what is still to be delivered. */
  private static final class Listener {
    final String id;
    final LinkedBlockingQueue<byte[]> waiting = new LinkedBlockingQueue<byte[]>(WAITING);
    Listener(String id) { this.id = id; }
    void leave() { waiting.clear(); waiting.offer(LEAVE); }
  }

  public HostServer(Map<String, Long> files, Source source) { this.files = files; this.source = source; }

  /** Opens the door (0 = any free one) and returns its number. */
  public int start(int port) throws IOException {
    final ServerSocket d = new ServerSocket();
    d.setReuseAddress(true);
    d.bind(new InetSocketAddress(port), 50);
    door = d;
    Thread t = new Thread(new Runnable() { public void run() { welcome(d); } }, "host-door");
    t.setDaemon(true);
    t.start();
    return d.getLocalPort();
  }

  public void stop() {
    try { if (door != null) door.close(); } catch (IOException e) { /* already closed */ }
    guests.shutdownNow();
  }

  private void welcome(ServerSocket d) {
    while (!d.isClosed()) {
      try {
        final Socket s = d.accept();
        try { guests.execute(new Runnable() { public void run() { serve(s); } }); }
        catch (RejectedExecutionException full) { s.close(); }
      } catch (IOException e) { /* the door closed, or one guest went away */ }
    }
  }

  private void serve(Socket s) {
    try {
      s.setSoTimeout(IDLE_MS);
      s.setTcpNoDelay(true);
      InputStream in = new BufferedInputStream(s.getInputStream());
      OutputStream out = s.getOutputStream();
      String head;
      while ((head = readHead(in)) != null) if (!(head.startsWith(" /room/", Math.max(0, head.indexOf(' '))) ? room(head, in, out) : answer(head, out))) break;
    } catch (IOException e) { /* the guest went away */
    } finally { try { s.close(); } catch (IOException e) { /* closed */ } }
  }

  /** The head of one request, or null when the guest closed. */
  private static String readHead(InputStream in) throws IOException {
    ByteArrayOutputStream b = new ByteArrayOutputStream(512);
    int c, end = 0;
    while ((c = in.read()) >= 0) {
      b.write(c);
      if (c == '\n') { if (++end == 2) return b.toString("ISO-8859-1"); } else if (c != '\r') end = 0;
      if (b.size() > MAX_HEAD) throw new IOException("head too big");
    }
    return null;
  }

  private static String header(String head, String name) {
    for (String l : head.split("\r?\n")) { int i = l.indexOf(':'); if (i > 0 && l.substring(0, i).trim().equalsIgnoreCase(name)) return l.substring(i + 1).trim(); }
    return "";
  }

  /** GET /room/name?id=who stays open and brings the messages; POST sends them, one per line. False = close the line. */
  private boolean room(String head, InputStream in, OutputStream out) throws IOException {
    Matcher m = ROOM.matcher(head);
    if (!m.find()) { plain(out, "404 Not Found", "", false); return false; }
    String name = m.group(2), id = m.group(3);
    if (id == null) { plain(out, "400 Bad Request", "", false); return false; }
    if (m.group(1).equals("GET")) { listen(name, id, out); return false; }
    int size;
    try { size = Integer.parseInt(header(head, "Content-Length")); } catch (NumberFormatException e) { size = -1; }
    if (size < 0 || size > MAX_BODY) { plain(out, "413 Payload Too Large", "", false); return false; }
    byte[] body = new byte[size];
    for (int got = 0, n; got < size; got += n) if ((n = in.read(body, got, size - got)) < 0) throw new EOFException(name);
    List<Listener> others = rooms.get(name);
    if (others != null) for (String line : new String(body, "UTF-8").replace("\r", "").split("\n")) {
      if (line.isEmpty()) continue;
      byte[] event = ("data: " + line + "\n\n").getBytes("UTF-8");
      // a guest who no longer takes the messages leaves the room; the browser calls again
      for (Listener l : others) if (!l.id.equals(id) && !l.waiting.offer(event)) l.leave();
    }
    plain(out, "204 No Content", "", true);
    return true;
  }

  private void listen(String name, String id, OutputStream out) throws IOException {
    Listener me = new Listener(id);
    synchronized (rooms) {
      CopyOnWriteArrayList<Listener> all = rooms.get(name);
      if (all == null) rooms.put(name, all = new CopyOnWriteArrayList<Listener>());
      for (Listener l : all) if (l.id.equals(id)) { all.remove(l); l.leave(); }
      all.add(me);
    }
    try {
      out.write("HTTP/1.1 200 OK\r\nContent-Type: text/event-stream; charset=utf-8\r\nCache-Control: no-store\r\nConnection: close\r\n\r\nretry: 1000\n\n".getBytes("UTF-8"));
      out.flush();
      while (true) {
        byte[] event = me.waiting.poll(10, TimeUnit.SECONDS);
        if (event == LEAVE) return;
        // a beat in the silence: the server finds out who went away, and the page knows that the line is alive
        out.write(event == null ? "event: beat\ndata: 1\n\n".getBytes("UTF-8") : event);
        if (me.waiting.isEmpty()) out.flush();
      }
    } catch (InterruptedException e) { /* the server is closing */
    } finally {
      synchronized (rooms) {
        CopyOnWriteArrayList<Listener> all = rooms.get(name);
        if (all != null) { all.remove(me); if (all.isEmpty()) rooms.remove(name); }
      }
    }
  }

  /** Answers one request; false = close the line. */
  private boolean answer(String head, OutputStream out) throws IOException {
    String[] first = head.split("\r?\n", 2)[0].split(" ");
    if (first.length != 3 || !first[2].startsWith("HTTP/1.")) { plain(out, "400 Bad Request", "", false); return false; }
    boolean keep = first[2].equals("HTTP/1.1") && !header(head, "Connection").equalsIgnoreCase("close"), body = first[0].equals("GET");
    if (!body && !first[0].equals("HEAD")) { plain(out, "405 Method Not Allowed", "Allow: GET, HEAD\r\n", false); return false; }
    String path = first[1], query = "";
    int q = path.indexOf('?');
    if (q >= 0) { query = path.substring(q); path = path.substring(0, q); }
    try { path = URLDecoder.decode(path.replace("+", "%2B"), "UTF-8"); } catch (IllegalArgumentException e) { plain(out, "400 Bad Request", "", keep); return keep; }
    if (path.equals("/")) { plain(out, "302 Found", "Location: /kids/\r\n", keep); return keep; }
    String url = path.endsWith("/") ? path + "index.html" : path;
    Long size = files.get(url);
    if (size == null) {
      // a folder asked for without its last bar
      if (files.containsKey(path + "/index.html")) plain(out, "302 Found", "Location: " + first[1].substring(0, first[1].length() - query.length()) + "/" + query + "\r\n", keep);
      else plain(out, "404 Not Found", "", keep);
      return keep;
    }
    long from = 0, to = size - 1;
    boolean piece = false;
    String range = header(head, "Range");
    if (range.startsWith("bytes=") && range.indexOf(',') < 0) {
      String[] r = range.substring(6).split("-", -1);
      try {
        if (r.length == 2 && r[0].isEmpty()) { from = Math.max(0, size - Long.parseLong(r[1])); piece = true; }
        else if (r.length == 2) { from = Long.parseLong(r[0]); if (!r[1].isEmpty()) to = Math.min(to, Long.parseLong(r[1])); piece = true; }
      } catch (NumberFormatException e) { from = 0; to = size - 1; piece = false; }
      if (piece && (from >= size || from > to)) { plain(out, "416 Range Not Satisfiable", "Content-Range: bytes */" + size + "\r\n", keep); return keep; }
    }
    String type = TYPES.get(url.substring(url.lastIndexOf('.') + 1));
    StringBuilder h = new StringBuilder("HTTP/1.1 ").append(piece ? "206 Partial Content" : "200 OK").append("\r\nContent-Type: ").append(type == null ? "application/octet-stream" : type)
      .append("\r\nContent-Length: ").append(to - from + 1).append("\r\nAccept-Ranges: bytes\r\nCache-Control: no-cache\r\nX-Content-Type-Options: nosniff\r\n");
    if (piece) h.append("Content-Range: bytes ").append(from).append('-').append(to).append('/').append(size).append("\r\n");
    out.write(h.append(keep ? "" : "Connection: close\r\n").append("\r\n").toString().getBytes("ISO-8859-1"));
    if (body) copy(url, from, to - from + 1, out);
    out.flush();
    return keep;
  }

  private void copy(String url, long skip, long left, OutputStream out) throws IOException {
    InputStream in = source.open(url);
    try {
      while (skip > 0) { long n = in.skip(skip); if (n <= 0) { if (in.read() < 0) throw new EOFException(url); n = 1; } skip -= n; }
      byte[] b = new byte[32 * 1024];
      while (left > 0) { int n = in.read(b, 0, (int) Math.min(b.length, left)); if (n < 0) throw new EOFException(url); out.write(b, 0, n); left -= n; }
    } finally { in.close(); }
  }

  private static void plain(OutputStream out, String status, String more, boolean keep) throws IOException {
    out.write(("HTTP/1.1 " + status + "\r\n" + more + "Content-Length: 0\r\n" + (keep ? "" : "Connection: close\r\n") + "\r\n").getBytes("ISO-8859-1"));
    out.flush();
  }
}
