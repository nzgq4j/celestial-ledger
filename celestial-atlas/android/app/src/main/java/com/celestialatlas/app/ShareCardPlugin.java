package com.celestialatlas.app;

import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;

import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

/**
 * Share a badge card (a PNG made in the web layer) through Android's share sheet.
 * The image is written to the app's cache (cache/share/), exposed read-only through
 * the app's FileProvider, and replaced by the next card. Nothing else is stored.
 */
@CapacitorPlugin(name = "ShareCard")
public class ShareCardPlugin extends Plugin {

    /** Cards are 1080 × 1080 PNGs of a few hundred KB; refuse anything far larger. */
    private static final int MAX_BYTES = 8 * 1024 * 1024;

    @PluginMethod
    public void share(PluginCall call) {
        String base64 = call.getString("base64");
        String filename = call.getString("filename", "badge.png");
        String text = call.getString("text", "");
        String title = call.getString("title", "");
        if (base64 == null || base64.isEmpty()) {
            call.reject("An image is required", "INVALID_ARGUMENT");
            return;
        }
        if (!filename.matches("[A-Za-z0-9_-]{1,60}\\.png")) {
            call.reject("The file name must be letters, digits, dashes or underscores ending in .png", "INVALID_ARGUMENT");
            return;
        }
        byte[] bytes;
        try {
            bytes = Base64.decode(base64, Base64.DEFAULT);
        } catch (IllegalArgumentException e) {
            call.reject("The image is not valid base64", "INVALID_ARGUMENT");
            return;
        }
        if (bytes.length == 0 || bytes.length > MAX_BYTES) {
            call.reject("The image is empty or too large", "INVALID_ARGUMENT");
            return;
        }

        File dir = new File(getContext().getCacheDir(), "share");
        File[] old = dir.listFiles();
        if (old != null) for (File f : old) //noinspection ResultOfMethodCallIgnored
            f.delete();
        if (!dir.exists() && !dir.mkdirs()) {
            call.reject("Could not prepare the image", "FAILED");
            return;
        }
        File file = new File(dir, filename);
        try (FileOutputStream out = new FileOutputStream(file)) {
            out.write(bytes);
        } catch (IOException e) {
            call.reject("Could not prepare the image", "FAILED");
            return;
        }

        Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
        Intent send = new Intent(Intent.ACTION_SEND);
        send.setType("image/png");
        send.putExtra(Intent.EXTRA_STREAM, uri);
        if (!text.isEmpty()) send.putExtra(Intent.EXTRA_TEXT, text);
        if (!title.isEmpty()) send.putExtra(Intent.EXTRA_TITLE, title);
        send.setClipData(ClipData.newRawUri(title, uri));
        send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

        Intent chooser = Intent.createChooser(send, title.isEmpty() ? null : title);
        chooser.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        startActivityForResult(call, chooser, "shareResult");
    }

    @ActivityCallback
    private void shareResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        // Android does not report whether anything was sent, only that the sheet closed.
        JSObject ret = new JSObject();
        ret.put("shared", true);
        call.resolve(ret);
    }
}
