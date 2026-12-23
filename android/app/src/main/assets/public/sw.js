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
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "1872c500de691dce40960bb85481de07"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "07feff33f17e7fb76cfbd11e7bd2fe43"
  }, {
    "url": "pwa-512x512.png",
    "revision": "89958aab0d3af75f40eb11f9d75d259d"
  }, {
    "url": "pwa-192x192.png",
    "revision": "9a7e6afeb1d9a44b4fc6d6321c27f435"
  }, {
    "url": "index.html",
    "revision": "f80e7c0dd360ee845b31c91ce1212991"
  }, {
    "url": "icon.svg",
    "revision": "868c3cd462969c270d64c9c1db775a86"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "2f1b67b10b09093fd53e287a3eecfdae"
  }, {
    "url": "assets/index-Csj0375X.css",
    "revision": null
  }, {
    "url": "assets/index-BaKHJF0f.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "2f1b67b10b09093fd53e287a3eecfdae"
  }, {
    "url": "icon.svg",
    "revision": "868c3cd462969c270d64c9c1db775a86"
  }, {
    "url": "pwa-192x192.png",
    "revision": "9a7e6afeb1d9a44b4fc6d6321c27f435"
  }, {
    "url": "pwa-512x512.png",
    "revision": "89958aab0d3af75f40eb11f9d75d259d"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "07feff33f17e7fb76cfbd11e7bd2fe43"
  }, {
    "url": "manifest.webmanifest",
    "revision": "f61e9365484102710b7b840ba8f51eda"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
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
