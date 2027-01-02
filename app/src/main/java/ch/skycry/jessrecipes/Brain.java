package ch.skycry.jessrecipes;

import android.app.ActivityManager;
import android.app.DownloadManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.Message;
import android.os.Messenger;
import android.os.RemoteException;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.function.Consumer;
import org.json.JSONException;
import org.json.JSONObject;

/** L'IA qui comprend les recettes : son téléchargement (une seule fois, en wifi) et les questions qu'on lui pose. Rien ne quitte le téléphone. */
final class Brain {
    private static final String URL = "https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm/resolve/0cf3bf1bda4b23e529296ca85ea8ba97807e027c/gemma-4-E2B-it.litertlm";
    private static final String SHA = "181938105e0eefd105961417e8da75903eacda102c4fce9ce90f50b97139a63c";
    private static final long SIZE = 2588147712L, MEMORY = 5_300_000_000L, MAX_WAIT = 240_000, REST = 45_000;
    private static final String NAME = "ia-gemma4-e2b.litertlm", PART = NAME + ".part";

    private final Context context;
    private final SharedPreferences store;
    private final DownloadManager downloads;
    private final Handler main = new Handler(Looper.getMainLooper());
    private volatile boolean checking;
    private String problem;

    Brain(Context c) {
        context = c.getApplicationContext();
        store = context.getSharedPreferences("ia", Context.MODE_PRIVATE);
        downloads = context.getSystemService(DownloadManager.class);
    }

    private File file(String name) { File d = context.getExternalFilesDir(null); return d == null ? null : new File(d, name); }

    boolean ready() { File f = file(NAME); return f != null && f.length() == SIZE; }

    private boolean possible() {
        boolean arm = false;
        for (String a : Build.SUPPORTED_64_BIT_ABIS) arm |= BuildConfig.IA_ABI.equals(a);
        ActivityManager.MemoryInfo m = new ActivityManager.MemoryInfo();
        context.getSystemService(ActivityManager.class).getMemoryInfo(m);
        return arm && m.totalMem >= MEMORY && file(NAME) != null;
    }

    /** { etat: impossible | absente | attente | telecharge | verifie | prete, p, erreur } */
    String describe() {
        try {
            JSONObject o = new JSONObject();
            if (ready()) return o.put("etat", "prete").toString();
            if (!possible()) return o.put("etat", "impossible").toString();
            if (checking) return o.put("etat", "verifie").toString();
            long id = store.getLong("id", -1);
            if (id >= 0) try (Cursor c = downloads.query(new DownloadManager.Query().setFilterById(id))) {
                if (c != null && c.moveToFirst()) {
                    int s = c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
                    long done = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
                    if (s == DownloadManager.STATUS_SUCCESSFUL) { check(); return o.put("etat", "verifie").toString(); }
                    if (s != DownloadManager.STATUS_FAILED) return o.put("etat", s == DownloadManager.STATUS_RUNNING ? "telecharge" : "attente").put("p", Math.max(0, done) * 100 / SIZE).toString();
                }
                // Échec, ou téléchargement annulé depuis la notification.
                problem = "Le téléchargement s’est arrêté.";
                remove();
            }
            return o.put("etat", "absente").put("erreur", problem == null ? JSONObject.NULL : problem).toString();
        } catch (JSONException e) { throw new IllegalStateException(e); }
    }

    void download() {
        if (ready() || !possible() || store.getLong("id", -1) >= 0) return;
        problem = null;
        File part = file(PART);
        part.delete();
        if (part.getParentFile().getUsableSpace() < SIZE + 500_000_000L) { problem = "Il faut 3,1 Go libres sur le téléphone."; return; }
        try {
            long id = downloads.enqueue(new DownloadManager.Request(Uri.parse(URL))
                    .setTitle("Jess Recipes : IA des recettes")
                    .setAllowedOverMetered(false)
                    .setAllowedOverRoaming(false)
                    .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE)
                    .setDestinationUri(Uri.fromFile(part)));
            store.edit().putLong("id", id).apply();
        } catch (RuntimeException e) { problem = "Android a refusé le téléchargement."; }
    }

    /** Annule le téléchargement ou supprime l'IA installée. */
    void remove() {
        long id = store.getLong("id", -1);
        store.edit().remove("id").apply();
        if (id >= 0) downloads.remove(id);
        for (String n : new String[]{PART, NAME}) { File f = file(n); if (f != null) f.delete(); }
        main.post(quit);
    }

    private synchronized void check() {
        if (checking) return;
        checking = true;
        new Thread(() -> {
            File part = file(PART);
            boolean good = false;
            try (InputStream in = new FileInputStream(part)) {
                MessageDigest d = MessageDigest.getInstance("SHA-256");
                byte[] b = new byte[1 << 20];
                for (int n; (n = in.read(b)) > 0; ) d.update(b, 0, n);
                StringBuilder s = new StringBuilder();
                for (byte x : d.digest()) s.append(String.format("%02x", x));
                good = SHA.contentEquals(s) && part.renameTo(file(NAME));
            } catch (IOException | GeneralSecurityException ignored) { }
            long id = store.getLong("id", -1);
            // Le fichier a changé de nom : Android ne supprime plus que la trace du téléchargement.
            store.edit().remove("id").apply();
            if (id >= 0) downloads.remove(id);
            if (!good) { part.delete(); problem = "Le fichier reçu est abîmé. Réessaie."; }
            checking = false;
        }).start();
    }

    // ---------- questions

    private Messenger service;
    private ServiceConnection link;
    private Consumer<String> waiting;
    private String question;
    private int number;
    private final Runnable quit = this::quit;

    /** Répond toujours une fois, sur le fil principal ; null si l'IA n'a pas pu répondre. À appeler sur le fil principal. */
    void write(String prompt, Consumer<String> answer) {
        main.removeCallbacks(quit);
        finish(null);
        int id = ++number;
        waiting = answer;
        main.postDelayed(() -> { if (id == number && waiting != null) { finish(null); quit(); } }, MAX_WAIT);
        question = prompt;
        if (service != null) { send(id, prompt); return; }
        if (link != null) return;      // déjà en train de démarrer : la question partira dès que l'IA répond
        link = new ServiceConnection() {
            @Override public void onServiceConnected(ComponentName n, IBinder b) { service = new Messenger(b); if (waiting != null) send(number, question); }
            @Override public void onServiceDisconnected(ComponentName n) { finish(null); quit(); }
        };
        if (!context.bindService(new Intent(context, BrainService.class), link, Context.BIND_AUTO_CREATE | Context.BIND_IMPORTANT)) { finish(null); quit(); }
    }

    private void send(int id, String prompt) {
        Message m = Message.obtain(null, id);
        Bundle b = new Bundle();
        b.putString("modele", file(NAME).getPath());
        b.putString("consigne", prompt);
        m.setData(b);
        m.replyTo = new Messenger(new Handler(Looper.getMainLooper(), r -> {
            if (r.what == number) finish(r.getData().getString("texte"));
            main.removeCallbacks(quit);
            main.postDelayed(quit, REST);
            return true;
        }));
        try { service.send(m); } catch (RemoteException e) { finish(null); quit(); }
    }

    private void finish(String text) { Consumer<String> w = waiting; waiting = null; if (w != null) w.accept(text); }

    /** Arrête l'IA et libère sa mémoire. */
    void quit() {
        main.removeCallbacks(quit);
        if (link != null) { try { context.unbindService(link); } catch (IllegalArgumentException ignored) { } }
        link = null;
        service = null;
        finish(null);
    }
}
