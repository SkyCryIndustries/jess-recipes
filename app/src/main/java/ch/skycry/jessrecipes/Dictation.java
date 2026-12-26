package ch.skycry.jessrecipes;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import java.util.ArrayList;

/**
 * Dictée (français, portugais ou anglais) avec la reconnaissance vocale du téléphone.
 * Android s'arrête à chaque silence : on relance l'écoute jusqu'à ce que la personne ait fini.
 */
final class Dictation implements RecognitionListener {
    interface Sink { void send(String kind, String text); }
    private static final int MAX_SILENCES = 3;

    private final Activity activity;
    private final Sink sink;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final Runnable listen = this::listen;
    private SpeechRecognizer rec;
    private boolean on;
    private int silences;
    private long lastLevel;
    private String language = "fr-FR";

    Dictation(Activity a, Sink s) { activity = a; sink = s; }

    void start(String lang) {
        if (on) return;
        if (!SpeechRecognizer.isRecognitionAvailable(activity)) {
            sink.send("error", "Ce téléphone n’a pas de reconnaissance vocale. Tu peux utiliser le micro du clavier.");
            return;
        }
        language = lang;
        on = true;
        silences = 0;
        rec = SpeechRecognizer.createSpeechRecognizer(activity);
        rec.setRecognitionListener(this);
        listen();
    }

    private void listen() {
        if (!on) return;
        rec.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE, language)
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, activity.getPackageName()));
    }

    /** Fin demandée par la personne : la phrase en cours est encore récupérée par la page (dernier texte partiel). */
    void stop() {
        if (!on) return;
        end();
        sink.send("end", "");
    }

    private void end() {
        on = false;
        main.removeCallbacks(listen);
        if (rec != null) { rec.cancel(); rec.destroy(); rec = null; }
    }

    private void again(int delay) { main.removeCallbacks(listen); main.postDelayed(listen, delay); }

    private static String best(Bundle b) {
        ArrayList<String> l = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        return l == null || l.isEmpty() ? "" : l.get(0).trim();
    }

    @Override public void onReadyForSpeech(Bundle b) { if (on) sink.send("ready", ""); }

    @Override public void onPartialResults(Bundle b) {
        String t = best(b);
        if (on && !t.isEmpty()) sink.send("partial", t);
    }

    @Override public void onResults(Bundle b) {
        if (!on) return;
        silences = 0;
        sink.send("final", best(b));
        again(60);
    }

    @Override public void onError(int e) {
        if (!on) return;
        String m;
        switch (e) {
            case SpeechRecognizer.ERROR_NO_MATCH:
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
                if (++silences >= MAX_SILENCES) stop(); else again(120);
                return;
            case SpeechRecognizer.ERROR_RECOGNIZER_BUSY:
            case SpeechRecognizer.ERROR_CLIENT:
                if (++silences < MAX_SILENCES) { again(500); return; }
                m = "La reconnaissance vocale est occupée. Réessaie dans un instant.";
                break;
            case SpeechRecognizer.ERROR_NETWORK:
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
            case SpeechRecognizer.ERROR_SERVER:
                m = "La dictée a besoin d’internet sur ce téléphone. Vérifie ta connexion.";
                break;
            case 12: // ERROR_LANGUAGE_NOT_SUPPORTED
            case 13: // ERROR_LANGUAGE_UNAVAILABLE
                m = "Cette langue n’est pas installée pour la dictée. Ajoute-la dans les réglages de saisie vocale du téléphone.";
                break;
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                m = "Autorise le micro pour Jess Recipes, puis réessaie.";
                break;
            default:
                m = "La dictée s’est arrêtée. Réessaie.";
        }
        end();
        sink.send("error", m);
    }

    @Override public void onRmsChanged(float db) {
        long now = System.currentTimeMillis();
        if (!on || now - lastLevel < 90) return;
        lastLevel = now;
        sink.send("level", String.valueOf(Math.max(0, Math.min(1, (db + 2) / 12))));
    }

    @Override public void onBeginningOfSpeech() { }
    @Override public void onBufferReceived(byte[] b) { }
    @Override public void onEndOfSpeech() { }
    @Override public void onEvent(int t, Bundle b) { }
}
