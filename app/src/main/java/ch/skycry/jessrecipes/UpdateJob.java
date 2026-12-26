package ch.skycry.jessrecipes;

import android.app.job.JobParameters;
import android.app.job.JobService;

/** Cherche une nouvelle version en arrière-plan et prévient par une notification. */
public final class UpdateJob extends JobService {
    @Override public boolean onStartJob(JobParameters p) {
        new Thread(() -> { Updater.checkAndNotify(this); jobFinished(p, false); }).start();
        return true;
    }

    @Override public boolean onStopJob(JobParameters p) { return true; }
}
