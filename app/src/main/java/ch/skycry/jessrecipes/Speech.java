package ch.skycry.jessrecipes;

import android.content.Context;
import android.media.AudioFormat;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.net.Uri;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Arrays;

/**
 * Paroles d'une vidéo, entendues sur le téléphone comme dans AI Clip This : un détecteur de voix garde seulement
 * les passages parlés, et la reconnaissance vocale ne travaille que sur eux. La musique n'est jamais transcrite.
 * Tout s'appelle hors du fil principal.
 */
final class Speech {
    interface Progress { void at(int percent); }
    static final int RATE = 16000;
    private static final int MAX_SECONDS = 15 * 60;
    private static final String MODEL_URL = "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small-q5_1.bin";
    private static final String MODEL_SHA = "ae85e4a935d7a567bd102fe55afc16bb595bdb618e11b2fc7591bc08120411bb";
    static final long MODEL_SIZE = 190085487;
    private static boolean ready;

    private static native void init(String libraries);
    private static native void cancel(boolean stop);
    private static native float[] voices(String model, float[] pcm, int threads);
    private static native byte[] words(String model, float[] pcm, int threads);

    static synchronized void open(Context c) {
        if (ready) return;
        System.loadLibrary("paroles");
        init(c.getApplicationInfo().nativeLibraryDir);
        ready = true;
    }

    static void stop() { if (ready) cancel(true); }

    private static int threads() { return Math.max(2, Math.min(4, Runtime.getRuntime().availableProcessors() - 2)); }

    // ---------- son

    /** Son d'une vidéo, en 16 kHz mono. Tableau vide si elle n'a pas de son. */
    static float[] audio(Context c, Uri uri) throws IOException {
        MediaExtractor x = new MediaExtractor();
        MediaCodec codec = null;
        try {
            x.setDataSource(c, uri, null);
            MediaFormat f = null;
            for (int i = 0; i < x.getTrackCount() && f == null; i++) {
                MediaFormat t = x.getTrackFormat(i);
                String mime = t.getString(MediaFormat.KEY_MIME);
                if (mime != null && mime.startsWith("audio/")) { x.selectTrack(i); f = t; }
            }
            if (f == null) return new float[0];
            codec = MediaCodec.createDecoderByType(f.getString(MediaFormat.KEY_MIME));
            codec.configure(f, null, null, 0);
            codec.start();
            return decode(x, codec, f);
        } catch (IllegalStateException | IllegalArgumentException e) {
            throw new IOException(e);
        } finally {
            if (codec != null) codec.release();
            x.release();
        }
    }

    private static float[] decode(MediaExtractor x, MediaCodec codec, MediaFormat in) {
        int rate = in.getInteger(MediaFormat.KEY_SAMPLE_RATE), channels = in.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
        boolean floats = false, fed = false;
        float[] out = new float[RATE * 90];
        int n = 0;
        // Moyenne des échantillons qui tombent dans chaque pas de 1/16000 s.
        double sum = 0, position = 0;
        int count = 0;
        MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
        while (n < RATE * MAX_SECONDS) {
            if (!fed) {
                int i = codec.dequeueInputBuffer(10000);
                if (i >= 0) {
                    int size = x.readSampleData(codec.getInputBuffer(i), 0);
                    if (size < 0) { codec.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM); fed = true; }
                    else { codec.queueInputBuffer(i, 0, size, x.getSampleTime(), 0); x.advance(); }
                }
            }
            int o = codec.dequeueOutputBuffer(info, 10000);
            if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                MediaFormat f = codec.getOutputFormat();
                rate = f.getInteger(MediaFormat.KEY_SAMPLE_RATE);
                channels = f.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
                floats = f.containsKey(MediaFormat.KEY_PCM_ENCODING) && f.getInteger(MediaFormat.KEY_PCM_ENCODING) == AudioFormat.ENCODING_PCM_FLOAT;
            } else if (o >= 0) {
                ByteBuffer b = codec.getOutputBuffer(o).order(ByteOrder.LITTLE_ENDIAN);
                b.position(info.offset).limit(info.offset + info.size);
                int frame = channels * (floats ? 4 : 2);
                double step = (double) RATE / rate;
                while (b.remaining() >= frame) {
                    float v = 0;
                    for (int k = 0; k < channels; k++) v += floats ? b.getFloat() : b.getShort() / 32768f;
                    sum += v / channels;
                    count++;
                    position += step;
                    while (position >= 1) {
                        if (n == out.length) out = Arrays.copyOf(out, n * 2);
                        out[n++] = (float) (sum / count);
                        position -= 1;
                        if (position < 1) { sum = 0; count = 0; }
                    }
                }
                codec.releaseOutputBuffer(o, false);
                if ((info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) break;
            }
        }
        return Arrays.copyOf(out, n);
    }

    /** Ne garde que les passages parlés, séparés par un court silence. Vide : personne ne parle. */
    static float[] voicesOnly(Context c, float[] pcm) throws IOException {
        if (pcm.length < RATE) return new float[0];
        float[] t = voices(asset(c, "silero-vad.bin").getPath(), pcm, 1);     // calculs minuscules : un seul cœur est plus rapide
        if (t == null) throw new IOException("détecteur de voix");
        int gap = RATE * 3 / 10, n = 0;
        for (int i = 0; i + 1 < t.length; i += 2) n += Math.round((t[i + 1] - t[i]) * RATE) + gap;
        float[] out = new float[n + RATE];
        n = 0;
        for (int i = 0; i + 1 < t.length; i += 2) {
            int a = Math.max(0, Math.round(t[i] * RATE)), b = Math.min(pcm.length, Math.round(t[i + 1] * RATE));
            if (b <= a) continue;
            System.arraycopy(pcm, a, out, n, b - a);
            n += b - a + gap;
        }
        // Moins de deux secondes de voix : un cri ou un refrain, pas une recette.
        return n < RATE * 2 ? new float[0] : Arrays.copyOf(out, n);
    }

    static String transcribe(Context c, float[] speech) throws IOException {
        cancel(false);
        byte[] b = words(model(c).getPath(), speech, threads());
        if (b == null) throw new IOException("transcription");
        return new String(b, StandardCharsets.UTF_8).trim();
    }

    // ---------- modèle

    private static File model(Context c) { return new File(c.getNoBackupFilesDir(), "paroles-small-q5_1.bin"); }
    static boolean hasModel(Context c) { return model(c).length() == MODEL_SIZE; }

    /** Télécharge le modèle une seule fois ; une coupure reprend où elle s'était arrêtée. */
    static void download(Context c, Progress p, java.util.function.BooleanSupplier stopped) throws IOException {
        File part = new File(c.getNoBackupFilesDir(), "paroles.partiel");
        if (part.length() > MODEL_SIZE) part.delete();
        long got = part.length();
        if (got < MODEL_SIZE) {
            HttpURLConnection h = (HttpURLConnection) new URL(MODEL_URL).openConnection();
            h.setConnectTimeout(15000);
            h.setReadTimeout(30000);
            h.setRequestProperty("User-Agent", "Jess-Recipes");
            if (got > 0) h.setRequestProperty("Range", "bytes=" + got + "-");
            try {
                int code = h.getResponseCode();
                if (code != 200 && code != 206) throw new IOException("HTTP " + code);
                if (code == 200) got = 0;
                try (InputStream in = h.getInputStream(); FileOutputStream out = new FileOutputStream(part, got > 0)) {
                    byte[] buf = new byte[1 << 16];
                    int shown = -1;
                    for (int n; (n = in.read(buf)) > 0; ) {
                        if (stopped.getAsBoolean()) throw new IOException("annulé");
                        out.write(buf, 0, n);
                        got += n;
                        int pc = (int) Math.min(100, got * 100 / MODEL_SIZE);
                        if (pc != shown) { shown = pc; p.at(pc); }
                    }
                }
            } finally {
                h.disconnect();
            }
        }
        if (part.length() < MODEL_SIZE) throw new IOException("interrompu");
        if (!hash(part).equals(MODEL_SHA)) { part.delete(); throw new IOException("fichier abîmé"); }
        if (!part.renameTo(model(c))) throw new IOException("stockage");
    }

    private static File asset(Context c, String name) throws IOException {
        File f = new File(c.getNoBackupFilesDir(), name);
        try (InputStream in = c.getAssets().open(name)) {
            if (f.length() == in.available()) return f;
            File t = new File(f.getPath() + ".tmp");
            try (FileOutputStream out = new FileOutputStream(t)) {
                byte[] buf = new byte[1 << 16];
                for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
            }
            if (!t.renameTo(f)) throw new IOException("stockage");
        }
        return f;
    }

    private static String hash(File f) throws IOException {
        try (InputStream in = new FileInputStream(f)) {
            MessageDigest d = MessageDigest.getInstance("SHA-256");
            byte[] buf = new byte[1 << 16];
            for (int n; (n = in.read(buf)) > 0; ) d.update(buf, 0, n);
            StringBuilder s = new StringBuilder();
            for (byte b : d.digest()) s.append(String.format("%02x", b));
            return s.toString();
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
