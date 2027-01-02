package ch.skycry.jessrecipes;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.util.AtomicFile;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.json.JSONException;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final int MIC = 1, NOTIF = 2, CAMERA = 3, GALLERY = 4, VIDEO = 5;
    private WebView web;
    private Dictation voice;
    private Importer importer;
    private String shared;                 // texte partagé depuis une autre app, tant que la page n'est pas prête
    private Uri photo, video;
    private final Writer writer = new Writer();
    private Brain brain;
    private AtomicFile file;
    private boolean loaded, visible, dead, update;
    private int top, bottom;
    private String language = "fr-FR";
    private final Runnable push = this::push;

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        file = new AtomicFile(new File(getFilesDir(), "recettes.json"));
        voice = new Dictation(this, (kind, text) -> {
            if (loaded) js("app.voice('" + kind + "'," + JSONObject.quote(text) + ")");
        });
        // Version d'essai locale seulement (voir -PserveurTest) : page inspectable depuis l'ordinateur.
        if (BuildConfig.API.startsWith("http:")) WebView.setWebContentsDebuggingEnabled(true);
        brain = new Brain(this);
        importer = new Importer(this, (kind, data) -> { if (loaded) js("app.recu('" + kind + "'," + data + ")"); });
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.fond));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        web.addJavascriptInterface(new Bridge(), "Natif");
        web.setWebViewClient(new Client());
        FrameLayout frame = new FrameLayout(this);
        frame.addView(web);
        setContentView(frame);
        edgeToEdge(frame);
        if (b == null) share(getIntent());
        update = b == null && Updater.UPDATE.equals(getIntent().getAction());
        Updater.get(this).onChange = push;
        Updater.schedule(this);
        web.postDelayed(() -> { if (visible) Updater.get(this).check(true); }, 2500);
        web.loadUrl("https://" + HOST + "/index.html");
    }

    @SuppressWarnings("deprecation")
    private void edgeToEdge(FrameLayout frame) {
        if (Build.VERSION.SDK_INT >= 29) getWindow().setNavigationBarContrastEnforced(false);
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        else frame.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        frame.setOnApplyWindowInsetsListener((v, in) -> {
            int keyboard;
            if (Build.VERSION.SDK_INT >= 30) {
                Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                top = i.top;
                bottom = i.bottom;
                keyboard = in.getInsets(WindowInsets.Type.ime()).bottom;
            } else {
                top = in.getSystemWindowInsetTop();
                bottom = in.getStableInsetBottom();
                keyboard = in.getSystemWindowInsetBottom() > bottom ? in.getSystemWindowInsetBottom() : 0;
            }
            // Clavier ouvert : la page s'arrête juste au-dessus.
            v.setPadding(0, 0, 0, keyboard);
            if (keyboard > 0) bottom = 0;
            pushInsets();
            return in;
        });
    }

    @Override protected void onResume() {
        super.onResume();
        visible = true;
        if (dead) { recreate(); return; }
        Updater.get(this).shown(this);
        if (update) { update = false; Updater.get(this).updateNow(); }
        push();
        pushShared();
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (Updater.UPDATE.equals(i.getAction())) update = true;
        share(i);
    }

    /** « Partager » depuis TikTok ou Instagram. */
    private void share(Intent i) {
        if (!Intent.ACTION_SEND.equals(i.getAction())) return;
        @SuppressWarnings("deprecation") Uri file = i.getParcelableExtra(Intent.EXTRA_STREAM);
        if (file != null && i.getType() != null && i.getType().startsWith("video/")) { video = file; return; }
        String t = i.getStringExtra(Intent.EXTRA_TEXT);
        if (t != null && t.length() < 20000) shared = t;
    }

    private void pushShared() {
        if (!loaded) return;
        if (shared != null) { js("app.partage(" + JSONObject.quote(shared) + ")"); shared = null; }
        if (video != null) { js("app.lecture('video')"); importer.video(video); video = null; }
        if (photo != null) { js("app.lecture()"); importer.photo(photo); photo = null; }
    }

    @SuppressWarnings("deprecation")
    private void ask(Intent i, int code) {
        try { startActivityForResult(i, code); }
        catch (ActivityNotFoundException | SecurityException e) { js("app.recu('photo',{ok:false,lignes:[]})"); }
    }

    @SuppressWarnings("deprecation")
    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (result != RESULT_OK) return;
        if (code == CAMERA && PhotoProvider.file(this).length() > 0) photo = PhotoProvider.uri(this);
        if (code == GALLERY && data != null) photo = data.getData();
        if (code == VIDEO && data != null) video = data.getData();
        pushShared();
    }

    @Override protected void onPause() {
        super.onPause();
        visible = false;
        voice.stop();
        if (Updater.get(this).screen == this) Updater.get(this).screen = null;
    }

    @Override protected void onDestroy() {
        if (Updater.get(this).onChange == push) Updater.get(this).onChange = null;
        importer.cancel();
        brain.quit();
        web.destroy();
        super.onDestroy();
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (!loaded) { super.onBackPressed(); return; }
        web.evaluateJavascript("app.back()", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }

    @Override public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        if (code == MIC) {
            if (has(Manifest.permission.RECORD_AUDIO)) voice.start(language);
            else {
                boolean blocked = !shouldShowRequestPermissionRationale(Manifest.permission.RECORD_AUDIO);
                js("app.voice('" + (blocked ? "blocked" : "error") + "','Autorise le micro pour dicter tes recettes.')");
            }
        }
        push();
    }

    private boolean has(String p) { return checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }

    private void open(Intent i) {
        try { startActivity(i); } catch (ActivityNotFoundException e) { startActivity(new Intent(Settings.ACTION_SETTINGS)); }
    }

    private void push() {
        if (!loaded || !visible) return;
        try { js("app.update(" + Updater.get(this).describe() + ")"); } catch (JSONException e) { throw new IllegalStateException(e); }
    }

    private void pushInsets() {
        float d = getResources().getDisplayMetrics().density;
        if (loaded) js(String.format(Locale.ROOT, "app.insets(%.1f,%.1f)", top / d, bottom / d));
    }

    private void written(int id, String t) {
        if (loaded) js("app.recu('ia',{id:" + id + ",texte:" + (t == null ? "null" : JSONObject.quote(t)) + "})");
    }

    private void js(String code) { web.evaluateJavascript(code, null); }

    /** Appelé depuis la page. */
    private final class Bridge {
        @JavascriptInterface public void ready() { runOnUiThread(() -> { loaded = true; pushInsets(); push(); pushShared(); }); }

        /** Recettes enregistrées ; "" s'il n'y en a pas encore. */
        @JavascriptInterface public String load() {
            synchronized (file) {
                try { return new String(file.readFully(), StandardCharsets.UTF_8); }
                catch (FileNotFoundException e) { return ""; }
                catch (IOException e) { return null; }
            }
        }

        /** Écrit tout le fichier, ou ne touche pas à l'ancien si quelque chose se passe mal. */
        @JavascriptInterface public boolean save(String json) {
            synchronized (file) {
                FileOutputStream out = null;
                try {
                    out = file.startWrite();
                    out.write(json.getBytes(StandardCharsets.UTF_8));
                    file.finishWrite(out);
                    return true;
                } catch (IOException e) {
                    if (out != null) file.failWrite(out);
                    return false;
                }
            }
        }

        @JavascriptInterface public void listen(String lang) {
            runOnUiThread(() -> {
                language = lang;
                if (has(Manifest.permission.RECORD_AUDIO)) voice.start(language);
                else requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIC);
            });
        }

        /** Description de la vidéo ; répond par app.recu('lien', …). */
        @JavascriptInterface public void readLink(String url) { runOnUiThread(() -> importer.link(url)); }
        @JavascriptInterface public void cancelRead() { runOnUiThread(() -> { importer.cancel(); Speech.stop(); brain.quit(); }); }

        /** Télécharger le modèle de reconnaissance vocale, ou continuer sans les paroles. */
        @JavascriptInterface public void speechModel(boolean yes) { runOnUiThread(() -> importer.model(yes)); }

        /** Rédaction par l'IA du téléphone ; répond par app.recu('ia', …). */
        @JavascriptInterface public void write(int id, String prompt) {
            runOnUiThread(() -> {
                // L'IA installée depuis l'app d'abord, sinon celle d'Android s'il y en a une.
                if (brain.ready()) brain.write(prompt, t -> { if (t == null) writer.write(prompt, x -> written(id, x)); else written(id, t); });
                else writer.write(prompt, t -> written(id, t));
            });
        }

        @JavascriptInterface public String brain() { return brain.describe(); }
        @JavascriptInterface public void brainDownload() { brain.download(); }
        @JavascriptInterface public void brainRemove() { runOnUiThread(brain::remove); }

        @JavascriptInterface public void pickVideo() {
            runOnUiThread(() -> ask(new Intent(Intent.ACTION_GET_CONTENT).setType("video/*").addCategory(Intent.CATEGORY_OPENABLE), VIDEO));
        }

        @JavascriptInterface public void takePhoto() {
            runOnUiThread(() -> {
                PhotoProvider.file(MainActivity.this).delete();
                Intent i = new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE)
                        .putExtra(android.provider.MediaStore.EXTRA_OUTPUT, PhotoProvider.uri(MainActivity.this))
                        .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(android.content.ClipData.newRawUri("", PhotoProvider.uri(MainActivity.this)));
                ask(i, CAMERA);
            });
        }

        @JavascriptInterface public void pickPhoto() {
            runOnUiThread(() -> ask(new Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE), GALLERY));
        }

        @JavascriptInterface public String clipboard() {
            android.content.ClipData c = getSystemService(android.content.ClipboardManager.class).getPrimaryClip();
            CharSequence t = c == null || c.getItemCount() == 0 ? null : c.getItemAt(0).coerceToText(MainActivity.this);
            return t == null ? "" : t.toString();
        }

        /** Ouvre la vidéo d'origine, dans TikTok ou Instagram si l'app est installée. */
        @JavascriptInterface public void openVideo(String url) {
            runOnUiThread(() -> {
                Uri u = Uri.parse(url);
                if ("https".equals(u.getScheme()) && Importer.known(u.getHost())) open(new Intent(Intent.ACTION_VIEW, u));
            });
        }

        @JavascriptInterface public void stopListening() { runOnUiThread(voice::stop); }

        @JavascriptInterface public void askNotifications() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33 && !has(Manifest.permission.POST_NOTIFICATIONS))
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIF);
            });
        }

        @JavascriptInterface public void openNotifications() {
            runOnUiThread(() -> open(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                    .putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())));
        }

        @JavascriptInterface public void openDetails() {
            runOnUiThread(() -> open(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))));
        }

        @JavascriptInterface public void checkUpdate() { runOnUiThread(() -> Updater.get(MainActivity.this).check(false)); }
        @JavascriptInterface public void installUpdate() { runOnUiThread(() -> Updater.get(MainActivity.this).install()); }
        @JavascriptInterface public void updateLater() { runOnUiThread(() -> Updater.get(MainActivity.this).later()); }
        @JavascriptInterface public void allowInstall() { runOnUiThread(() -> Updater.get(MainActivity.this).askPermission()); }
    }

    /** Sert les fichiers embarqués et bloque toute navigation hors de l'application. */
    private final class Client extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            String path = u.getPath().substring(1);
            String type = path.endsWith(".html") ? "text/html" : path.endsWith(".js") ? "text/javascript"
                    : path.endsWith(".css") ? "text/css" : "font/woff2";
            try {
                return new WebResourceResponse(type, type.startsWith("text") ? "utf-8" : null, getAssets().open(path));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, null);
            }
        }

        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            loaded = false;
            dead = true;
            if (visible) recreate();
            return true;
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            return !HOST.equals(r.getUrl().getHost());
        }
    }
}
