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
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import org.json.JSONTokener;

/**
 * Lit le texte d'une recette ailleurs : description d'une vidéo TikTok ou Instagram, ou feuille photographiée.
 * La photo est lue sur le téléphone. Pour une vidéo, seule sa page publique est ouverte, sans compte.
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
    private int job;

    Importer(Activity a, Sink s) { activity = a; sink = s; }

    static boolean known(String host) {
        return host != null && host.toLowerCase().matches("(?:.+\\.)?(?:tiktok\\.com|instagram\\.com)");
    }

    void cancel() {
        job++;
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

    private void answer(int id, String url, String text) {
        if (id != job) return;
        cancel();
        try { sink.send("lien", new JSONObject().put("url", url).put("texte", text)); }
        catch (JSONException e) { throw new IllegalStateException(e); }
    }

    private void tiktok(String url, int id) {
        String agent = WebSettings.getDefaultUserAgent(activity);
        new Thread(() -> {
            String text = "", end = url;
            try {
                HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
                c.setConnectTimeout(12000);
                c.setReadTimeout(12000);
                c.setRequestProperty("User-Agent", agent);
                try (InputStream in = c.getInputStream()) {
                    ByteArrayOutputStream out = new ByteArrayOutputStream();
                    byte[] buf = new byte[16384];
                    for (int n; out.size() < 4_000_000 && (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
                    // Un lien court (vm.tiktok.com) mène à la vraie adresse de la vidéo.
                    end = c.getURL().toString().replaceAll("[?#].*$", "");
                    Matcher m = DESC.matcher(out.toString("UTF-8"));
                    while (text.isEmpty() && m.find()) text = String.valueOf(new JSONTokener("\"" + m.group(1) + "\"").nextValue()).trim();
                } finally {
                    c.disconnect();
                }
            } catch (IOException | JSONException ignored) { }
            String t = text, e = end;
            main.post(() -> answer(id, e, t));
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
