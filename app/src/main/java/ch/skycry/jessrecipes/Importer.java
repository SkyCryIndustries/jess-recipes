package ch.skycry.jessrecipes;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.View;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import org.json.JSONTokener;

/**
 * Lit le texte d'une recette ailleurs : description d'une vidéo TikTok ou Instagram, ou feuille photographiée.
 * Photo et paroles sont lues sur le téléphone. Pour une vidéo en ligne, seule sa page publique est ouverte, sans compte.
 */
final class Importer {
    interface Sink { void send(String kind, JSONObject data); }
    private static final Pattern DESC = Pattern.compile("\"desc\":\"((?:[^\"\\\\]++|\\\\.)++)\"");
    private static final Pattern POST = Pattern.compile("/(?:p|reel|reels|tv)/([A-Za-z0-9_-]{5,})");
    /** Lit la description affichée par la page intégrée d'Instagram, sans le nom du compte ni les commentaires. */
    private static final String READ = "(()=>{const c=document.querySelector('.Caption');if(c){const d=c.cloneNode(true);"
            + "d.querySelectorAll('.CaptionUsername,.CaptionComments').forEach(x=>x.remove());"
            + "d.querySelectorAll('br').forEach(x=>x.replaceWith('\\n'));const t=d.textContent.trim();if(t)return t}return ''})()";
    private static final long MAX_WAIT = 15000;

    private final Activity activity;
    private final Sink sink;
    private final Handler main = new Handler(Looper.getMainLooper());
    private WebView hidden;
    private volatile int job;

    Importer(Activity a, Sink s) {
        activity = a;
        sink = s;
        // Vidéo laissée par une fermeture brutale.
        File[] old = a.getCacheDir().listFiles((d, n) -> n.startsWith("video-"));
        if (old != null) for (File f : old) f.delete();
    }

    static boolean known(String host) {
        return host != null && host.toLowerCase().matches("(?:.+\\.)?(?:tiktok\\.com|instagram\\.com)");
    }

    void cancel() {
        job++;
        waiting = null;
        if (hidden != null) {
            ((FrameLayout) hidden.getParent()).removeView(hidden);
            hidden.destroy();
            hidden = null;
        }
    }

    // ---------- lien

    void link(String url) {
        cancel();
        Uri u = Uri.parse(url);
        if (!"https".equals(u.getScheme()) || !known(u.getHost())) { answer(job, url, ""); return; }
        if (u.getHost().toLowerCase().endsWith("tiktok.com")) tiktok(url, job); else instagram(url, job);
    }

    private void answer(int id, String url, String text) { answer(id, url, text, "", ""); }

    /** etat : "" si tout va bien, "musique" si personne ne parle, "erreur" si le son n'a pas pu être lu. */
    private void answer(int id, String url, String text, String words, String etat) {
        if (id != job) return;
        cancel();
        try { sink.send("lien", new JSONObject().put("url", url).put("texte", text).put("paroles", words).put("etat", etat)); }
        catch (JSONException e) { throw new IllegalStateException(e); }
    }

    private void step(int id, String message, int percent) {
        main.post(() -> {
            if (id != job) return;
            try { sink.send("etat", new JSONObject().put("t", message).put("p", percent)); }
            catch (JSONException e) { throw new IllegalStateException(e); }
        });
    }

    private void tiktok(String url, int id) {
        String agent = WebSettings.getDefaultUserAgent(activity);
        new Thread(() -> {
            String text = "", end = url, words = "", etat = "";
            try {
                HttpURLConnection c = open(url, agent, null);
                String page;
                try (InputStream in = c.getInputStream()) { page = new String(read(in, 4_000_000), StandardCharsets.UTF_8); }
                finally { c.disconnect(); }
                // Un lien court (vm.tiktok.com) mène à la vraie adresse de la vidéo.
                end = c.getURL().toString().replaceAll("[?#].*$", "");
                Matcher m = DESC.matcher(page);
                while (text.isEmpty() && m.find()) text = String.valueOf(new JSONTokener("\"" + m.group(1) + "\"").nextValue()).trim();
                try {
                    JSONObject video = video(page);
                    String cookies = cookies(c);
                    // Le plus rapide d'abord : les paroles déjà transcrites par TikTok, dans la langue d'origine.
                    JSONArray subs = video == null ? null : video.optJSONArray("subtitleInfos");
                    for (int i = 0; subs != null && i < subs.length() && words.isEmpty(); i++) {
                        JSONObject s = subs.getJSONObject(i);
                        if (!"ASR".equals(s.optString("Source")) || !s.optString("Format", "webvtt").equals("webvtt")) continue;
                        HttpURLConnection v = open(s.getString("Url"), agent, cookies);
                        try (InputStream in = v.getInputStream()) { words = plain(new String(read(in, 1_000_000), StandardCharsets.UTF_8)); }
                        finally { v.disconnect(); }
                    }
                    String file = video == null ? "" : video.optString("playAddr");
                    if (words.isEmpty() && !file.isEmpty()) {
                        step(id, "J’écoute s’il y a des paroles…", -1);
                        File f = new File(activity.getCacheDir(), "video-" + id + ".mp4");
                        try {
                            HttpURLConnection v = open(file, agent, cookies);
                            try (InputStream in = v.getInputStream(); FileOutputStream out = new FileOutputStream(f)) {
                                byte[] buf = new byte[1 << 16];
                                long total = 0;
                                for (int n; (n = in.read(buf)) > 0 && (total += n) < 150_000_000 && id == job; ) out.write(buf, 0, n);
                            } finally { v.disconnect(); }
                            if (id == job) { listen(id, Uri.fromFile(f), end, text); return; }
                        } finally {
                            f.delete();              // la vidéo n'est jamais gardée
                        }
                    }
                } catch (IOException | JSONException | RuntimeException | LinkageError e) {
                    etat = "erreur";
                }
            } catch (IOException | JSONException ignored) { }
            String t = text, e = end, w = words, s = etat;
            main.post(() -> answer(id, e, t, w, s));
        }).start();
    }

    /** Partie « vidéo » des données que la page contient. */
    private static JSONObject video(String page) throws JSONException {
        int a = page.indexOf("__UNIVERSAL_DATA_FOR_REHYDRATION__");
        a = a < 0 ? -1 : page.indexOf('>', a);
        int b = a < 0 ? -1 : page.indexOf("</script>", a);
        if (b < 0) return null;
        JSONObject scope = new JSONObject(page.substring(a + 1, b)).optJSONObject("__DEFAULT_SCOPE__");
        for (String k : new String[]{"webapp.reflow.video.detail", "webapp.video-detail"}) {
            JSONObject o = scope == null ? null : scope.optJSONObject(k);
            o = o == null ? null : o.optJSONObject("itemInfo");
            o = o == null ? null : o.optJSONObject("itemStruct");
            if (o != null) return o.optJSONObject("video");
        }
        return null;
    }

    private static HttpURLConnection open(String url, String agent, String cookies) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(12000);
        c.setReadTimeout(20000);
        c.setRequestProperty("User-Agent", agent);
        if (cookies != null) {
            c.setRequestProperty("Cookie", cookies);
            c.setRequestProperty("Referer", "https://www.tiktok.com/");
        }
        return c;
    }

    private static String cookies(HttpURLConnection c) {
        StringBuilder s = new StringBuilder();
        for (Map.Entry<String, List<String>> h : c.getHeaderFields().entrySet())
            if ("set-cookie".equalsIgnoreCase(h.getKey())) for (String v : h.getValue()) s.append(v.split(";", 2)[0]).append("; ");
        return s.toString();
    }

    private static byte[] read(InputStream in, int max) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        for (int n; out.size() < max && (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
        return out.toByteArray();
    }

    /** Sous-titres WebVTT sans les minutages. */
    static String plain(String vtt) {
        StringBuilder s = new StringBuilder();
        for (String l : vtt.split("\\R")) if (!l.trim().isEmpty() && !l.contains("-->") && !l.startsWith("WEBVTT") && !l.matches("\\d+")) s.append(l.trim()).append(' ');
        return s.toString().trim();
    }

    // ---------- paroles

    private float[] waiting;
    private String waitingUrl, waitingText;

    /** Vidéo choisie sur le téléphone ou partagée depuis une autre app. */
    void video(Uri uri) {
        cancel();
        int id = job;
        step(id, "J’écoute s’il y a des paroles…", -1);
        new Thread(() -> {
            try { listen(id, uri, "", ""); }
            catch (IOException | RuntimeException | LinkageError e) { main.post(() -> answer(id, "", "", "", "erreur")); }
        }).start();
    }

    private void listen(int id, Uri uri, String url, String text) throws IOException {
        Speech.open(activity);
        float[] speech = Speech.voicesOnly(activity, Speech.audio(activity, uri));
        if (id != job) return;
        if (speech.length == 0) { main.post(() -> answer(id, url, text, "", "musique")); return; }
        if (Speech.hasModel(activity)) { transcribe(id, speech, url, text); return; }
        main.post(() -> {
            if (id != job) return;
            waiting = speech;
            waitingUrl = url;
            waitingText = text;
            try { sink.send("modele", new JSONObject().put("mo", Speech.MODEL_SIZE / 1_000_000)); }
            catch (JSONException e) { throw new IllegalStateException(e); }
        });
    }

    private void transcribe(int id, float[] speech, String url, String text) {
        step(id, "Je note ce qui est dit…", -1);
        String w = "", s = "";
        try { w = Speech.transcribe(activity, speech); } catch (IOException e) { s = "erreur"; }
        String words = w, etat = s;
        main.post(() -> answer(id, url, text, words, etat));
    }

    /** Réponse à la question du téléchargement : oui, ou continuer sans les paroles. */
    void model(boolean yes) {
        float[] speech = waiting;
        String url = waitingUrl, text = waitingText;
        int id = job;
        waiting = null;
        if (speech == null) return;
        if (!yes) { answer(id, url, text, "", "refus"); return; }
        new Thread(() -> {
            try {
                Speech.download(activity, p -> step(id, "Téléchargement : " + p + " %", p), () -> id != job);
                transcribe(id, speech, url, text);
            } catch (IOException e) {
                main.post(() -> answer(id, url, text, "", "erreur"));
            }
        }).start();
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void instagram(String url, int id) {
        Matcher m = POST.matcher(url);
        String[] address = {url};
        hidden = new WebView(activity);
        hidden.setVisibility(View.INVISIBLE);
        hidden.getSettings().setJavaScriptEnabled(true);
        hidden.getSettings().setDomStorageEnabled(true);
        hidden.getSettings().setMediaPlaybackRequiresUserGesture(true);
        hidden.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !"https".equals(r.getUrl().getScheme()) || !known(r.getUrl().getHost());
            }
        });
        ((FrameLayout) activity.findViewById(android.R.id.content)).addView(hidden, 0, new FrameLayout.LayoutParams(720, 1280));
        boolean[] embedded = {m.find()};
        if (embedded[0]) address[0] = "https://www.instagram.com/reel/" + m.group(1) + "/";
        hidden.loadUrl(embedded[0] ? embed(m.group(1)) : url);
        long limit = SystemClock.uptimeMillis() + MAX_WAIT;
        main.postDelayed(new Runnable() {
            @Override public void run() {
                if (id != job || hidden == null) return;
                if (SystemClock.uptimeMillis() > limit) { answer(id, address[0], ""); return; }
                if (!embedded[0]) {
                    // Lien de partage : on attend qu'il mène à la vraie publication.
                    Matcher n = POST.matcher(String.valueOf(hidden.getUrl()));
                    if (n.find()) {
                        embedded[0] = true;
                        address[0] = "https://www.instagram.com/reel/" + n.group(1) + "/";
                        hidden.loadUrl(embed(n.group(1)));
                    }
                    main.postDelayed(this, 500);
                    return;
                }
                hidden.evaluateJavascript(READ, r -> {
                    String t = "";
                    try { t = String.valueOf(new JSONTokener(r).nextValue()); } catch (JSONException ignored) { }
                    if (!t.isEmpty() && !t.equals("null")) answer(id, address[0], t);
                    else main.postDelayed(this, 500);
                });
            }
        }, 800);
    }

    private static String embed(String code) { return "https://www.instagram.com/p/" + code + "/embed/captioned/"; }

    // ---------- photo

    void photo(Uri uri) {
        cancel();
        int id = job;
        InputImage image;
        try { image = InputImage.fromFilePath(activity, uri); }      // tient compte du sens de la photo
        catch (IOException | RuntimeException e) { lines(id, null); return; }
        TextRecognizer reader = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
        reader.process(image).addOnCompleteListener(t -> {
            lines(id, t.isSuccessful() ? t.getResult() : null);
            reader.close();
        });
    }

    private void lines(int id, Text text) {
        if (id != job) return;
        try {
            JSONArray a = new JSONArray();
            if (text != null) for (Text.TextBlock b : text.getTextBlocks()) for (Text.Line l : b.getLines()) {
                Rect r = l.getBoundingBox();
                a.put(new JSONObject().put("t", l.getText()).put("x", r == null ? 0 : r.left).put("y", r == null ? 0 : r.top)
                        .put("l", r == null ? 0 : r.width()).put("h", r == null ? 0 : r.height()));
            }
            sink.send("photo", new JSONObject().put("lignes", a).put("ok", text != null));
        } catch (JSONException e) {
            throw new IllegalStateException(e);
        }
    }
}
