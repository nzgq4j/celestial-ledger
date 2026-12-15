package com.celestialatlas.app;

import android.os.CancellationSignal;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.credentials.exceptions.NoCredentialException;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;

/**
 * Sign in with the Google account already on the phone (Credential Manager).
 * Returns only a Google ID token; the web layer hands it to Supabase
 * (signInWithIdToken), which verifies it with Google. No browser is opened.
 */
@CapacitorPlugin(name = "GoogleSignIn")
public class GoogleSignInPlugin extends Plugin {

    @PluginMethod
    public void signIn(PluginCall call) {
        String serverClientId = call.getString("serverClientId");
        String nonce = call.getString("nonce");
        if (serverClientId == null || serverClientId.isEmpty() || nonce == null || nonce.isEmpty()) {
            call.reject("serverClientId and nonce are required", "INVALID_ARGUMENT");
            return;
        }

        GetSignInWithGoogleOption option = new GetSignInWithGoogleOption.Builder(serverClientId)
            .setNonce(nonce)
            .build();
        GetCredentialRequest request = new GetCredentialRequest.Builder()
            .addCredentialOption(option)
            .build();

        CredentialManager manager = CredentialManager.create(getContext());
        manager.getCredentialAsync(
            getActivity(),
            request,
            new CancellationSignal(),
            ContextCompat.getMainExecutor(getContext()),
            new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                @Override
                public void onResult(GetCredentialResponse response) {
                    Credential credential = response.getCredential();
                    if (credential instanceof CustomCredential
                        && GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(credential.getType())) {
                        try {
                            GoogleIdTokenCredential google = GoogleIdTokenCredential.createFrom(credential.getData());
                            JSObject result = new JSObject();
                            result.put("idToken", google.getIdToken());
                            call.resolve(result);
                        } catch (Exception e) {
                            JSObject data = new JSObject();
                            data.put("type", e.getClass().getName());
                            data.put("detail", String.valueOf(e.getMessage()));
                            call.reject("Google returned an unreadable credential", "INVALID_CREDENTIAL", data);
                        }
                    } else {
                        JSObject data = new JSObject();
                        data.put("type", credential.getType());
                        call.reject("Google returned an unexpected credential type", "INVALID_CREDENTIAL", data);
                    }
                }

                @Override
                public void onError(@NonNull GetCredentialException e) {
                    // Google's own error type and message go to the web layer, which shows and reports them.
                    JSObject data = new JSObject();
                    data.put("type", e.getType());
                    data.put("detail", String.valueOf(e.getMessage()));
                    data.put("exception", e.getClass().getSimpleName());
                    if (e instanceof GetCredentialCancellationException) {
                        call.reject("Sign-in was cancelled", "CANCELED", data);
                    } else if (e instanceof NoCredentialException) {
                        call.reject("No Google account is available", "NO_ACCOUNT", data);
                    } else {
                        call.reject("Google sign-in failed", "FAILED", data);
                    }
                }
            }
        );
    }
}
