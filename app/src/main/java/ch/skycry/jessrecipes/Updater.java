package ch.skycry.jessrecipes;

import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Mises à jour, comme dans AI Clip This et Walk for Me : la release GitHub « dev-build » contient version.json et l'APK.
 * En plus : une notification prévient des nouvelles versions même quand l'app est fermée, et l'installation
 * se fait sans reconfirmer quand Android le permet (Android 12 et plus).
 * Les champs ne sont touchés que depuis le fil principal.
 */
final class Updater {
    static final String UPDATE = "ch.skycry.jessrecipes.MAJ", STATUS = "ch.skycry.jessrecipes.INSTALLATION";
    private static final String API = BuildConfig.API + "/repos/" + BuildConfig.UPDATE_REPO + "/releases/tags/dev-build";
    private static final int NOTE = 1, JOB = 1;
    private static Updater instance;

    private final Context app;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    Runnable onChange;
    Activity screen;                       // écran visible, sinon null

    private boolean checking, running, announce, needPermission, autoInstall;
    private String result, reason, message, error;
    private Release next;
    private Intent confirm;
    private double progress;

    /** Une version publiée plus récente que celle installée. */
    static final class Release { int build; long size; String url, sha; }
    private static final class Unavailable extends Exception { Unavailable(String m) { super(m); } }

    static Updater get(Context c) {
        if (instance == null) instance = new Updater(c.getApplicationContext());
        return instance;
    }

    private Updater(Context c) {
        app = c;
        io.execute(() -> clean(BuildConfig.VERSION_CODE + 1));
    }

    // ---------- vérification

    /** Version plus récente disponible, ou null si l'app est à jour. À appeler hors du fil principal. */
    private static Release fetch() throws IOException, JSONException, Unavailable {
        JSONObject release = json(API);
        if (release == null) throw new Unavailable("La page des mises à jour ne répond pas. Réessaie plus tard.");
        JSONObject version = null, apk = null;
        JSONArray assets = release.getJSONArray("assets");
        for (int i = 0; i < assets.length(); i++) {
            JSONObject a = assets.getJSONObject(i);
            if (a.getString("name").equals("version.json")) version = json(a.getString("browser_download_url"));
            if (a.getString("name").equals(BuildConfig.UPDATE_FILE)) apk = a;
        }
        if (version == null) throw new Unavailable("Aucune version publiée pour l’instant.");
        Release r = new Release();
        r.build = version.getInt("build");
        if (r.build <= BuildConfig.VERSION_CODE) return null;
        // Le fichier doit être entièrement en ligne et correspondre à l'annonce.
        JSONObject f = version.getJSONObject("files").optJSONObject(BuildConfig.UPDATE_FILE);
        if (f == null || apk == null || apk.getLong("size") != f.getLong("size"))
            throw new Unavailable("Une nouvelle version est en cours de publication. Réessaie dans quelques minutes.");
        r.url = apk.getString("browser_download_url");
        r.sha = f.getString("sha256");
        r.size = f.getLong("size");
        return r;
    }

    void check(boolean quiet) {
        if (checking || running) return;
        checking = true;
        if (!quiet) { result = null; changed(); }
        io.execute(() -> {
            String res, why = null;
            Release found = null;
            try {
                found = fetch();
                res = found == null ? "uptodate" : "available";
            } catch (Unavailable e) {
                res = "unavailable"; why = e.getMessage();
            } catch (IOException e) {
                res = "unavailable"; why = "Pas de connexion internet.";
            } catch (JSONException e) {
                res = "unavailable"; why = "La réponse de GitHub est illisible. Réessaie plus tard.";
            }
            final String fr = res, fw = why;
            final Release f = found;
            main.post(() -> {
                checking = false;
                if (!quiet || f != null || autoInstall) { result = fr; reason = fw; }
                if (f != null) { next = f; if (quiet) announce = true; }
                if (autoInstall) { autoInstall = false; if (f != null) install(); }
                changed();
            });
        });
    }

    /** « Mettre à jour » touché dans la notification : tout s'enchaîne. */
    void updateNow() {
        app.getSystemService(NotificationManager.class).cancel(NOTE);
        if (running) return;
        if (next != null) { install(); return; }
        autoInstall = true;
        check(true);
    }

    void later() { announce = false; needPermission = false; error = null; changed(); }

    // ---------- téléchargement et installation

    void install() {
        if (running || next == null) return;
        announce = false;
        error = null;
        app.getSystemService(NotificationManager.class).cancel(NOTE);
        if (!app.getPackageManager().canRequestPackageInstalls()) { needPermission = true; changed(); return; }
        needPermission = false;
        running = true;
        report(0, "Recherche d’un fichier déjà téléchargé…");
        final Release r = next;
        io.execute(() -> {
            String problem = null;
            File apk = new File(dir(), "v" + r.build + ".apk");
            try {
                clean(r.build);
                if (!(apk.exists() && apk.length() == r.size && hash(apk).equals(r.sha))) {
                    download(r.url, apk, r.size);
                    post(0.92, "Vérification du fichier…");
                    if (!hash(apk).equals(r.sha)) {
                        apk.delete();
                        problem = "Le fichier téléchargé ne correspond pas à la version annoncée. Réessaie dans quelques minutes.";
                    }
                }
            } catch (IOException e) {
                problem = "Le téléchargement a été interrompu. Vérifie ta connexion internet.";
            }
            if (problem == null) {
                post(0.96, "Installation… L’app va se fermer quelques secondes.");
                try { commit(apk); } catch (IOException | RuntimeException e) { problem = "Android n’a pas accepté l’installation. Réessaie."; }
            }
            if (problem != null) { final String p = problem; main.post(() -> fail(p)); }
        });
    }

    private void commit(File apk) throws IOException {
        PackageInstaller pi = app.getPackageManager().getPackageInstaller();
        for (PackageInstaller.SessionInfo s : pi.getMySessions()) {
            try { pi.abandonSession(s.getSessionId()); } catch (RuntimeException ignored) { }
        }
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(app.getPackageName());
        p.setSize(apk.length());
        if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(p);
        try (PackageInstaller.Session s = pi.openSession(id)) {
            try (InputStream in = new FileInputStream(apk); OutputStream out = s.openWrite("app", 0, apk.length())) {
                byte[] buf = new byte[65536];
                for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
                s.fsync(out);
            }
            // Android complète cette réponse : elle doit rester modifiable, mais ne vise que notre propre récepteur.
            s.commit(PendingIntent.getBroadcast(app, id, new Intent(app, InstallReceiver.class).setAction(STATUS),
                    PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender());
        }
    }

    @SuppressWarnings("deprecation")
    void status(Intent i) {
        int s = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            confirm = i.getParcelableExtra(Intent.EXTRA_INTENT);
            report(0.98, "Touche « Mettre à jour » dans la fenêtre d’Android.");
            askConfirm();
        } else if (s == PackageInstaller.STATUS_FAILURE_ABORTED) {
            fail("L’installation a été annulée.");
        } else if (s == PackageInstaller.STATUS_FAILURE_STORAGE) {
            fail("Il n’y a plus assez de place sur le téléphone.");
        } else if (s == PackageInstaller.STATUS_FAILURE_CONFLICT) {
            fail("Android refuse cette version : sa signature est différente de celle installée.");
        } else if (s != PackageInstaller.STATUS_SUCCESS) {
            fail("Android n’a pas pu installer la mise à jour. Réessaie.");
        }
    }

    private void askConfirm() {
        if (confirm == null || screen == null) return;
        Intent c = confirm;
        confirm = null;
        try { screen.startActivity(c); } catch (RuntimeException e) { fail("Android n’a pas ouvert l’installation. Réessaie."); }
    }

    void shown(Activity a) {
        screen = a;
        askConfirm();
        if (needPermission && app.getPackageManager().canRequestPackageInstalls()) install();
    }

    void askPermission() {
        if (screen != null) screen.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + app.getPackageName())));
    }

    // ---------- notification

    /** Vérifie environ toutes les 6 heures, même quand l'app est fermée. */
    static void schedule(Context c) {
        JobScheduler js = c.getSystemService(JobScheduler.class);
        if (js.getPendingJob(JOB) != null) return;
        js.schedule(new JobInfo.Builder(JOB, new ComponentName(c, UpdateJob.class))
                .setPeriodic(6 * 3600_000L).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).build());
    }

    /** Appelé par UpdateJob, hors du fil principal. */
    static void checkAndNotify(Context c) {
        try {
            Release r = fetch();
            if (r == null) return;
            SharedPreferences p = c.getSharedPreferences("maj", 0);
            if (p.getInt("annoncee", 0) == r.build || get(c).screen != null) return;   // une seule notification par version
            Intent open = new Intent(c, MainActivity.class).setAction(UPDATE).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            PendingIntent pi = PendingIntent.getActivity(c, 1, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            Notification n = base(c).setContentTitle("Nouvelle version de Jess Recipes")
                    .setContentText("Touche pour passer à la version 0." + r.build + ".").setContentIntent(pi)
                    .addAction(new Notification.Action.Builder(null, "Mettre à jour", pi).build()).build();
            c.getSystemService(NotificationManager.class).notify(NOTE, n);
            p.edit().putInt("annoncee", r.build).apply();
        } catch (IOException | JSONException | Unavailable ignored) { }              // nouvel essai au prochain passage
    }

    static void notifyDone(Context c) {
        PendingIntent pi = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        c.getSystemService(NotificationManager.class).notify(NOTE, base(c).setContentTitle("Jess Recipes est à jour")
                .setContentText("Version " + BuildConfig.VERSION_NAME + " installée. Touche pour ouvrir.").setContentIntent(pi).build());
    }

    private static Notification.Builder base(Context c) {
        NotificationChannel ch = new NotificationChannel("maj", "Mises à jour", NotificationManager.IMPORTANCE_DEFAULT);
        c.getSystemService(NotificationManager.class).createNotificationChannel(ch);
        return new Notification.Builder(c, "maj").setSmallIcon(R.drawable.ic_note).setColor(c.getColor(R.color.prune)).setAutoCancel(true);
    }

    // ---------- outils

    private File dir() {
        File d = new File(app.getCacheDir(), "maj");
        d.mkdirs();
        return d;
    }

    private void clean(int keep) {
        File[] files = dir().listFiles();
        if (files != null) for (File f : files) if (!f.getName().equals("v" + keep + ".apk")) f.delete();
    }

    private void download(String from, File to, long expected) throws IOException {
        HttpURLConnection c = connect(from);
        try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(to)) {
            byte[] buf = new byte[65536];
            long got = 0;
            int shown = -1;
            for (int n; (n = in.read(buf)) > 0; ) {
                out.write(buf, 0, n);
                got += n;
                int pc = (int) Math.min(100, got * 100 / Math.max(1, expected));
                if (pc != shown) { shown = pc; post(pc * 0.009, "Téléchargement : " + pc + " %"); }
            }
        } finally {
            c.disconnect();
        }
    }

    private static HttpURLConnection connect(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(20000);
        c.setUseCaches(false);
        c.setRequestProperty("User-Agent", "Jess-Recipes");
        return c;
    }

    private static JSONObject json(String url) throws IOException, JSONException {
        HttpURLConnection c = connect(url);
        try {
            if (c.getResponseCode() != 200) return null;
            try (InputStream in = c.getInputStream()) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
                return new JSONObject(out.toString("UTF-8"));
            }
        } finally {
            c.disconnect();
        }
    }

    private static String hash(File f) throws IOException {
        try (InputStream in = new FileInputStream(f)) {
            MessageDigest d = MessageDigest.getInstance("SHA-256");
            byte[] buf = new byte[65536];
            for (int n; (n = in.read(buf)) > 0; ) d.update(buf, 0, n);
            StringBuilder s = new StringBuilder();
            for (byte b : d.digest()) s.append(String.format("%02x", b));
            return s.toString();
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private void fail(String m) { running = false; error = m; changed(); }
    private void post(double p, String m) { main.post(() -> report(p, m)); }
    private void report(double p, String m) { progress = p; message = m; changed(); }
    private void changed() { if (onChange != null) onChange.run(); }

    JSONObject describe() throws JSONException {
        return new JSONObject().put("version", BuildConfig.VERSION_NAME)
                .put("checking", checking).put("result", result).put("reason", reason)
                .put("next", next == null ? null : "0." + next.build).put("announce", announce).put("running", running)
                .put("needPermission", needPermission).put("progress", progress).put("message", message).put("error", error)
                .put("notif", app.getSystemService(NotificationManager.class).areNotificationsEnabled());
    }
}
