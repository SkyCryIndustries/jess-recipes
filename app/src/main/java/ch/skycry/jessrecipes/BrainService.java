package ch.skycry.jessrecipes;

import android.app.Service;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.os.Message;
import android.os.Messenger;
import android.os.RemoteException;
import android.util.Log;
import com.google.ai.edge.litertlm.Backend;
import com.google.ai.edge.litertlm.Content;
import com.google.ai.edge.litertlm.Conversation;
import com.google.ai.edge.litertlm.ConversationConfig;
import com.google.ai.edge.litertlm.Engine;
import com.google.ai.edge.litertlm.EngineConfig;
import com.google.ai.edge.litertlm.SamplerConfig;
import java.util.Collections;

/**
 * Fait tourner l'IA (Gemma 4 E2B) dans un processus à part : elle occupe beaucoup de mémoire,
 * et si Android l'arrête ou si elle plante, l'application reste ouverte.
 */
public final class BrainService extends Service {
    private static final int TOKENS = 4096, ANSWER = 700;
    private HandlerThread thread;
    private Messenger messenger;
    private Engine engine;
    private String loaded;

    @Override public void onCreate() {
        super.onCreate();
        thread = new HandlerThread("ia");
        thread.start();
        messenger = new Messenger(new Handler(thread.getLooper(), m -> { answer(m); return true; }));
    }

    @Override public IBinder onBind(Intent i) { return messenger.getBinder(); }

    private void answer(Message m) {
        Bundle b = new Bundle();
        try { b.putString("texte", write(m.getData().getString("modele"), m.getData().getString("consigne"))); }
        catch (Exception | LinkageError e) { Log.w("JessIA", "Pas de réponse", e); }
        Message r = Message.obtain(null, m.what);
        r.setData(b);
        try { m.replyTo.send(r); } catch (RemoteException ignored) { }
    }

    private String write(String model, String prompt) {
        if (engine == null || !model.equals(loaded)) {
            if (engine != null) engine.close();
            engine = null;
            Engine e = new Engine(new EngineConfig(model, new Backend.CPU(), null, null, TOKENS, null, getCacheDir().getPath()));
            e.initialize();
            engine = e;
            loaded = model;
        }
        // Les caractères hors du plan de base (emojis) font planter le moteur.
        String clean = prompt.replaceAll("[^\\u0000-\\uD7FF\\uE000-\\uFFFF]", " ");
        ConversationConfig config = new ConversationConfig(null, Collections.emptyList(), Collections.emptyList(), new SamplerConfig(1, 1.0, 0.1, 0));
        StringBuilder s = new StringBuilder();
        try (Conversation c = engine.createConversation(config)) {
            for (Content x : c.sendMessage(clean, Collections.emptyMap(), null, null, null, ANSWER).getContents().getContents())
                if (x instanceof Content.Text) s.append(((Content.Text) x).getText());
        }
        return s.toString();
    }

    /** Plus personne n'écoute : on rend toute la mémoire d'un coup. */
    @Override public void onDestroy() {
        super.onDestroy();
        android.os.Process.killProcess(android.os.Process.myPid());
    }
}
