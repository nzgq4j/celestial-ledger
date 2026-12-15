package com.celestialatlas.app;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // App-local plugins are registered before the bridge starts.
        registerPlugin(PlayBillingPlugin.class);
        registerPlugin(GoogleSignInPlugin.class);
        registerPlugin(ShareCardPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
