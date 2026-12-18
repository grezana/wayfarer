/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-d667eb67'], (function (workbox) { 'use strict';

  self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
      self.skipWaiting();
    }
  });

  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.svg",
    "revision": "cad360ddec144cdc43b0ea0f0d70be40"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "95f3fbd7e2a6a3f7ac0cd60db35722b2"
  }, {
    "url": "pwa-512x512.svg",
    "revision": "bead2a6d596acc8c9fd2b4f1fab40298"
  }, {
    "url": "pwa-512x512.png",
    "revision": "8b164e037076a44b7bcd1905392639d5"
  }, {
    "url": "pwa-192x192.svg",
    "revision": "ff9b2abf9a0da3f3363cac0f14a74c3a"
  }, {
    "url": "pwa-192x192.png",
    "revision": "9efdf519e4888773274972f0d04cd38a"
  }, {
    "url": "index.html",
    "revision": "f825d0dcfc4acb00c14efd3e99b9057b"
  }, {
    "url": "favicon.ico",
    "revision": "6d12d5dec6f39883e954d203b480d772"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "a9d51061eabb329e7d88ea96f29037b0"
  }, {
    "url": "assets/useMemberProfiles-DzcAoWtH.js",
    "revision": null
  }, {
    "url": "assets/trash-DLPqIzbx.js",
    "revision": null
  }, {
    "url": "assets/rotate-ccw-clock-dAu4aSob.js",
    "revision": null
  }, {
    "url": "assets/placeCategories-DI1jKAZi.js",
    "revision": null
  }, {
    "url": "assets/minus-BIRjccxO.js",
    "revision": null
  }, {
    "url": "assets/log-in-BGW27sGK.js",
    "revision": null
  }, {
    "url": "assets/link-horizontal-off-BMvRQkL-.js",
    "revision": null
  }, {
    "url": "assets/info-l8zXusDq.js",
    "revision": null
  }, {
    "url": "assets/index-D-Dey7GP.js",
    "revision": null
  }, {
    "url": "assets/index-BkzG6jzg.css",
    "revision": null
  }, {
    "url": "assets/firebase-Z-LusBDp.js",
    "revision": null
  }, {
    "url": "assets/eye-off-Bk9iCe5y.js",
    "revision": null
  }, {
    "url": "assets/eye-aFtNxupc.js",
    "revision": null
  }, {
    "url": "assets/clock-Xafy9WTf.js",
    "revision": null
  }, {
    "url": "assets/chevron-up-DAJbExoW.js",
    "revision": null
  }, {
    "url": "assets/WeatherChip-BYwHDkY8.js",
    "revision": null
  }, {
    "url": "assets/TripsPage-PLxo4LA1.js",
    "revision": null
  }, {
    "url": "assets/TripMembersPage-2NWLzRma.js",
    "revision": null
  }, {
    "url": "assets/TripDetailPage-B01dP9kZ.js",
    "revision": null
  }, {
    "url": "assets/ShareTripDialog-BdKcD6r7.js",
    "revision": null
  }, {
    "url": "assets/SettingsSecurityPage-DkwtTx0A.js",
    "revision": null
  }, {
    "url": "assets/SettingsRemindersPage-CvdqGAmy.js",
    "revision": null
  }, {
    "url": "assets/SettingsPage-DSEOEnWH.js",
    "revision": null
  }, {
    "url": "assets/SettingsMasterColumn-C402QTq3.js",
    "revision": null
  }, {
    "url": "assets/SettingsGeneralPage-GiSNJmto.js",
    "revision": null
  }, {
    "url": "assets/SettingsBackupPage-BF9b2a68.js",
    "revision": null
  }, {
    "url": "assets/SettingsAppearancePage-BPYDQhK4.js",
    "revision": null
  }, {
    "url": "assets/SettingsAboutPage-DlV0e9dt.js",
    "revision": null
  }, {
    "url": "assets/PlaceFormDialog-YkpJBaUr.js",
    "revision": null
  }, {
    "url": "assets/MemberAvatarStack-C1UvwrC8.js",
    "revision": null
  }, {
    "url": "assets/MapPage-B5o4DTIU.js",
    "revision": null
  }, {
    "url": "assets/JoinTripPage-fGWSz3ra.js",
    "revision": null
  }, {
    "url": "assets/GlassSwitch-BGnPA3TI.js",
    "revision": null
  }, {
    "url": "assets/GlassStatTile-C26sp-aC.js",
    "revision": null
  }, {
    "url": "assets/GlassSelect-CaYnsGzL.js",
    "revision": null
  }, {
    "url": "assets/GlassSegmentedControl-B_r8320z.js",
    "revision": null
  }, {
    "url": "assets/BudgetPage-CwnnjZo-.js",
    "revision": null
  }, {
    "url": "assets/aistudio/tripmate-theme_5acb35f4.css",
    "revision": null
  }, {
    "url": "assets/aistudio/tripmate-iris-theme_fc7f2110.css",
    "revision": null
  }, {
    "url": "assets/aistudio/screenshot_1_1e4b4b96.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_f733ea7b.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_dbad8c6d.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_da80c500.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_c5bb468c.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_917ad353.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_8b19a9e2.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_870baefc.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_6e599a82.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_6c5f1c45.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_53e9e845.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Trips___Light_808f9c4f.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Trips___Dark_e0fa6039.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Tripmate___Liquid_Glass_UI_Kit_f204871e.html",
    "revision": null
  }, {
    "url": "assets/aistudio/Settings___Light_3e23bfb2.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Settings___Dark_07331667.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screens___Budget___Add_Expense_a1add01c.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Pop-ups___New_Trip__Add_Place__Flight_a9e9de7a.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Map___Light_3b695678.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Map___Dark_ed2d9a86.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Itinerary___Light_2622414b.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Itinerary___Dark_7a5cd66a.png",
    "revision": null
  }, {
    "url": "assets/aistudio/FX_Rates___Light_e56391fd.png",
    "revision": null
  }, {
    "url": "assets/aistudio/FX_Rates___Dark_48a17834.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Budget___Light_ec8bb12c.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Budget___Dark_114fc4f1.png",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "a9d51061eabb329e7d88ea96f29037b0"
  }, {
    "url": "favicon.ico",
    "revision": "6d12d5dec6f39883e954d203b480d772"
  }, {
    "url": "pwa-192x192.png",
    "revision": "9efdf519e4888773274972f0d04cd38a"
  }, {
    "url": "pwa-192x192.svg",
    "revision": "ff9b2abf9a0da3f3363cac0f14a74c3a"
  }, {
    "url": "pwa-512x512.png",
    "revision": "8b164e037076a44b7bcd1905392639d5"
  }, {
    "url": "pwa-512x512.svg",
    "revision": "bead2a6d596acc8c9fd2b4f1fab40298"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "95f3fbd7e2a6a3f7ac0cd60db35722b2"
  }, {
    "url": "pwa-maskable-512x512.svg",
    "revision": "cad360ddec144cdc43b0ea0f0d70be40"
  }, {
    "url": "manifest.webmanifest",
    "revision": "b2899aa4f9a905ee94024d6e09551876"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("/index.html"), {
    denylist: [/^\/__/, /^\/runtime-config\.json$/]
  }));
  workbox.registerRoute(/\/runtime-config\.json$/, new workbox.NetworkOnly(), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
