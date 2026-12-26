package ch.skycry.jessrecipes;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Suit l'installation d'une mise à jour, puis prévient quand elle est faite. */
public final class InstallReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction())) {
            Updater.schedule(c);
            Updater.notifyDone(c);
        } else if (Updater.STATUS.equals(i.getAction())) {
            Updater.get(c).status(i);
        }
    }
}
