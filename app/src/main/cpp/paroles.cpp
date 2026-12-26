#include <jni.h>
#include <atomic>
#include <string>
#include <vector>
#include "ggml-backend.h"
#include "whisper.h"

static std::atomic<bool> stop{false};
static void quiet(enum ggml_log_level, const char *, void *) {}

static std::string text(JNIEnv *env, jstring s) {
    const char *c = env->GetStringUTFChars(s, nullptr);
    std::string r(c);
    env->ReleaseStringUTFChars(s, c);
    return r;
}

extern "C" JNIEXPORT void JNICALL Java_ch_skycry_jessrecipes_Speech_init(JNIEnv *env, jclass, jstring dir) {
    whisper_log_set(quiet, nullptr);
    ggml_backend_load_all_from_path(text(env, dir).c_str());
}

extern "C" JNIEXPORT void JNICALL Java_ch_skycry_jessrecipes_Speech_cancel(JNIEnv *, jclass, jboolean s) { stop = s; }

/** Passages parlés : début, fin, début, fin… en secondes. null si le détecteur ne s'ouvre pas. */
extern "C" JNIEXPORT jfloatArray JNICALL Java_ch_skycry_jessrecipes_Speech_voices(JNIEnv *env, jclass, jstring model, jfloatArray pcm, jint threads) {
    whisper_vad_context_params cp = whisper_vad_default_context_params();
    cp.n_threads = threads;
    cp.use_gpu = false;
    whisper_vad_context *v = whisper_vad_init_from_file_with_params(text(env, model).c_str(), cp);
    if (!v) return nullptr;
    whisper_vad_params p = whisper_vad_default_params();
    p.threshold = 0.5f;
    p.min_speech_duration_ms = 250;
    p.min_silence_duration_ms = 500;
    p.speech_pad_ms = 200;
    jsize n = env->GetArrayLength(pcm);
    jfloat *s = env->GetFloatArrayElements(pcm, nullptr);
    whisper_vad_segments *seg = whisper_vad_segments_from_samples(v, p, s, n);
    env->ReleaseFloatArrayElements(pcm, s, JNI_ABORT);
    std::vector<jfloat> out;
    if (seg) {
        for (int i = 0; i < whisper_vad_segments_n_segments(seg); i++) {
            out.push_back(whisper_vad_segments_get_segment_t0(seg, i) / 100.0f);   // centièmes de seconde
            out.push_back(whisper_vad_segments_get_segment_t1(seg, i) / 100.0f);
        }
        whisper_vad_free_segments(seg);
    }
    whisper_vad_free(v);
    jfloatArray r = env->NewFloatArray((jsize) out.size());
    env->SetFloatArrayRegion(r, 0, (jsize) out.size(), out.data());
    return r;
}

/** Paroles en UTF-8, ou null si le modèle ne s'ouvre pas ou si la lecture est annulée. */
extern "C" JNIEXPORT jbyteArray JNICALL Java_ch_skycry_jessrecipes_Speech_words(JNIEnv *env, jclass, jstring model, jfloatArray pcm, jint threads) {
    whisper_context_params cp = whisper_context_default_params();
    cp.use_gpu = false;
    whisper_context *w = whisper_init_from_file_with_params(text(env, model).c_str(), cp);
    if (!w) return nullptr;
    whisper_full_params p = whisper_full_default_params(WHISPER_SAMPLING_GREEDY);
    p.n_threads = threads;
    p.language = "auto";
    p.print_progress = p.print_realtime = p.print_timestamps = p.print_special = false;
    p.suppress_nst = true;
    p.abort_callback = [](void *) { return stop.load(); };
    jsize n = env->GetArrayLength(pcm);
    jfloat *s = env->GetFloatArrayElements(pcm, nullptr);
    int e = whisper_full(w, p, s, n);
    env->ReleaseFloatArrayElements(pcm, s, JNI_ABORT);
    std::string out;
    if (e == 0) for (int i = 0; i < whisper_full_n_segments(w); i++) out += whisper_full_get_segment_text(w, i);
    whisper_free(w);
    if (e != 0) return nullptr;
    jbyteArray r = env->NewByteArray((jsize) out.size());
    env->SetByteArrayRegion(r, 0, (jsize) out.size(), reinterpret_cast<const jbyte *>(out.data()));
    return r;
}
