package ch.skycry.jessrecipes;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import com.google.common.util.concurrent.ListenableFuture;
import com.google.mlkit.genai.common.DownloadCallback;
import com.google.mlkit.genai.common.FeatureStatus;
import com.google.mlkit.genai.common.GenAiException;
import com.google.mlkit.genai.prompt.GenerateContentRequest;
import com.google.mlkit.genai.prompt.GenerateContentResponse;
import com.google.mlkit.genai.prompt.Generation;
import com.google.mlkit.genai.prompt.TextPart;
import com.google.mlkit.genai.prompt.java.GenerativeModelFutures;
import java.util.function.Consumer;

/** L'IA intégrée à Android (Gemini Nano), quand le téléphone en a une. Le texte ne quitte pas le téléphone. */
final class Writer {
    private static final long MAX_WAIT = 60000;
    private final Handler main = new Handler(Looper.getMainLooper());
    private GenerativeModelFutures model;

    /** Répond toujours sur le fil principal ; null si l'IA est absente, pas encore installée ou en échec. */
    void write(String prompt, Consumer<String> answer) {
        boolean[] done = {false};
        Consumer<String> once = t -> main.post(() -> { if (!done[0]) { done[0] = true; answer.accept(t); } });
        main.postDelayed(() -> once.accept(null), MAX_WAIT);
        try {
            if (model == null) model = GenerativeModelFutures.from(Generation.INSTANCE.getClient());
            then(model.checkStatus(), once, status -> {
                if (status == FeatureStatus.AVAILABLE) {
                    GenerateContentRequest.Builder b = new GenerateContentRequest.Builder(new TextPart(prompt));
                    b.setTemperature(0.2f);
                    b.setTopK(16);
                    then(model.generateContent(b.build()), once, r -> once.accept(first(r)));
                } else {
                    // Prête pour la prochaine fois ; cette recette est faite sans elle.
                    if (status == FeatureStatus.DOWNLOADABLE) model.download(new Silent());
                    once.accept(null);
                }
            });
        } catch (RuntimeException | LinkageError e) {
            once.accept(null);
        }
    }

    private static String first(GenerateContentResponse r) {
        return r == null || r.getCandidates().isEmpty() ? null : r.getCandidates().get(0).getText();
    }

    private <T> void then(ListenableFuture<T> f, Consumer<String> failed, Consumer<T> next) {
        f.addListener(() -> {
            T v;
            try { v = f.get(); } catch (Exception e) { failed.accept(null); return; }
            try { next.accept(v); } catch (RuntimeException | LinkageError e) { failed.accept(null); }
        }, main::post);
    }

    private static final class Silent implements DownloadCallback {
        @Override public void onDownloadStarted(long bytes) { }
        @Override public void onDownloadProgress(long bytes) { }
        @Override public void onDownloadCompleted() { }
        @Override public void onDownloadFailed(GenAiException e) { }
    }
}
