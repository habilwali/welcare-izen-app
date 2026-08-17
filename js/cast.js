/*
 * In-room casting: automatic HDMI switching, plus the data feed for cast.html.
 *
 * Loaded on every page, because a guest normally starts the cast and then goes
 * back to browsing the menu. If this only ran on the casting page the picture
 * would never appear, and nothing would switch the television back afterwards.
 *
 * There is a single poll loop for the whole app. cast.html attaches to it with
 * castSubscribe() rather than polling separately, so the QR code on screen can
 * never disagree with the input the watcher has switched to.
 */
var CAST_SERVER = 'http://10.199.12.13';
var CAST_HDMI_PORT = 1;

(function () {
  var listeners = [];
  /* Unknown, not false: the HDMI window belongs to the television rather than
     to this document, so it is still on screen after a navigation or reload. */
  var showingChromecast = null;
  var hadAuthoritativeReply = false;
  var macAddress = null;
  var macResolved = false;
  var timer = null;

  var macAttempts = 0;
  var macReason = 'looking for the network';
  var macSource = '-';
  var lastRequest = null;

  function buildUrl(mac, wantQr) {
    return CAST_SERVER + '/api/roomcast?mac=' + encodeURIComponent(mac) +
           '&qr=' + (wantQr ? '1' : '0');
  }

  /* Samsung reports the address in several shapes depending on the model and
     the interface: with colons, with dashes, or as bare hex. */
  function normalizeMac(raw) {
    if (!raw) return null;
    var hex = String(raw).replace(/[^0-9A-Fa-f]/g, '').toUpperCase();
    if (hex.length !== 12) return null;
    if (/^0+$/.test(hex)) return null;
    return hex.match(/.{2}/g).join(':');
  }

  /* Same lookup the rest of the app uses, except a television we cannot
     identify reports null instead of 00:00:00:00:00:00. A zero MAC would make
     the set poll forever for a room that can never resolve. */
  function readMac(cb) {
    /* Samsung's own product API first. It answers on sets where the Tizen
       system properties report all zeros, which is the case here. */
    try {
      if (typeof webapis !== 'undefined' && webapis.network && webapis.network.getMac) {
        var viaWebapis = normalizeMac(webapis.network.getMac());
        if (viaWebapis) { macSource = 'webapis'; cb(viaWebapis); return; }
      }
    } catch (e) { /* fall through to the Tizen properties */ }

    if (typeof tizen === 'undefined' || !tizen.systeminfo) {
      macReason = 'no webapis, and Tizen system API unavailable';
      cb(null);
      return;
    }

    var fromWifi = function () {
      try {
        tizen.systeminfo.getPropertyValue('WIFI_NETWORK', function (wifi) {
          var mac = normalizeMac(wifi && wifi.macAddress);
          if (mac) { macSource = 'wifi'; cb(mac); return; }
          macReason = 'no address on webapis, ethernet or wifi';
          cb(null);
        }, function (e) {
          macReason = 'wifi lookup failed: ' + (e && e.name);
          cb(null);
        });
      } catch (e) {
        macReason = 'wifi lookup threw: ' + e.message;
        cb(null);
      }
    };

    try {
      tizen.systeminfo.getPropertyValue('ETHERNET_NETWORK', function (eth) {
        var mac = normalizeMac(eth && eth.macAddress);
        if (mac) { macSource = 'ethernet'; cb(mac); return; }
        fromWifi();
      }, fromWifi);
    } catch (e) {
      fromWifi();
    }
  }

  /* Retried, because at cold boot this can run before the network is up, and
     the property then answers with zeros rather than failing. */
  function resolveMac() {
    readMac(function (mac) {
      macAttempts++;

      if (mac) {
        macAddress = mac;
        macResolved = true;
        console.log('cast: MAC ' + mac);
        poll();
        return;
      }

      /* Kept retrying rather than giving up, because the interface can come up
         minutes after the app does and a set that stops asking stays dead
         until someone power-cycles it. The screen shows the reason meanwhile. */
      macResolved = true;
      console.log('cast: MAC attempt ' + macAttempts + ' failed (' + macReason + ')');
      notify(noMacResult());
      setTimeout(resolveMac, Math.min(3 + macAttempts * 2, 30) * 1000);
    });
  }

  function noMacResult() {
    return {
      state: 'no_mac',
      message: 'This TV is not set up for casting yet.',
      detail: macReason
    };
  }

  function hdmiSource(cb) {
    try {
      tizen.systeminfo.getPropertyValue('VIDEOSOURCE', function (info) {
        var list = (info && info.connected) || [];
        for (var i = 0; i < list.length; i++) {
          if (list[i].type === 'HDMI' && list[i].number === CAST_HDMI_PORT) {
            cb(list[i]);
            return;
          }
        }
        cb(null);
      }, function () { cb(null); });
    } catch (e) { cb(null); }
  }

  function showChromecast() {
    hdmiSource(function (source) {
      /* Every failure below falls back to showApp(), so a cast we could not put
         on screen leaves the menu visible instead of a half-applied input. */
      if (!source) {
        console.log('cast: nothing detected on HDMI ' + CAST_HDMI_PORT);
        showingChromecast = false;
        showApp();
        return;
      }
      try {
        tizen.tvwindow.setSource(source, function () {
          tizen.tvwindow.show(function () {}, function (e) {
            console.log('cast: show failed ' + e.name);
            showingChromecast = false;
            showApp();
          }, ['0', '0', '100%', '100%'], 'MAIN');
        }, function (e) {
          console.log('cast: setSource failed ' + e.name + ' ' + e.message);
          showingChromecast = false;
          showApp();
        });
      } catch (e) {
        console.log('cast: tvwindow unavailable ' + e.message);
        showingChromecast = false;
      }
    });
  }

  function showApp() {
    try { tizen.tvwindow.hide(function () {}, function () {}); } catch (e) {}
  }

  /* Act on a change of state only. Calling setSource on every poll makes the
     picture flicker every few seconds while a guest is watching.

     Compared against the tri-state above, so the first reply after a page load
     always settles the input. Testing "not currently showing" instead meant a
     cast that had already ended matched neither branch, hide() was never
     called, and the set sat on a dead input with the app alive behind it. */
  function applyInput(r) {
    var wantChromecast = !!r.active;
    if (showingChromecast === wantChromecast) return;

    showingChromecast = wantChromecast;
    if (wantChromecast) {
      showChromecast();
    } else {
      showApp();
    }
  }

  function notify(r) {
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](r); } catch (e) {}
    }
  }

  function schedule(seconds) {
    if (timer) clearTimeout(timer);
    /* Jitter, so 122 televisions coming back after a power cut do not all
       arrive on the same tick. */
    timer = setTimeout(poll, seconds * 1000 + Math.random() * 3000);
  }

  function poll() {
    if (!macAddress) return;

    /* The QR image is tens of kilobytes of base64. Only ask for it while a
       page is actually displaying one. */
    var wantQr = listeners.length > 0;
    var url = buildUrl(macAddress, wantQr) + '&_=' + Date.now();

    lastRequest = { url: url, status: null, body: null, error: null };

    var xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;

      lastRequest.status = xhr.status;
      lastRequest.body = xhr.responseText;

      /* Parsed whatever the status, because the endpoint explains a refusal in
         the body and answers 400 or 403 while doing so. Throwing that away
         leaves the screen saying "unavailable" when the server was willing to
         say exactly what was wrong. */
      var r = null;
      try {
        r = JSON.parse(xhr.responseText);
      } catch (e) {
        r = null;
        lastRequest.error = 'reply was not JSON';
      }

      if (r && r.state) {
        /* Only an authoritative reply may move the input. A transient server
           error must not yank a guest off a cast that is still running. */
        if (typeof r.active === 'boolean') {
          hadAuthoritativeReply = true;
          applyInput(r);
        }
        notify(r);
        schedule(r.poll_after || 10);
      } else {
        notify({
          state: 'error',
          message: 'Casting is unavailable right now.',
          detail: xhr.status ? ('HTTP ' + xhr.status)
                             : ('no reply from ' + CAST_SERVER)
        });
        schedule(15);
      }
    };
    xhr.send();
  }

  /* Called by cast.html. Returns an unsubscribe function. The first request is
     immediate, so the guest is not left looking at a blank panel for a whole
     poll interval. */
  window.castSubscribe = function (fn) {
    listeners.push(fn);

    /* Before the MAC lookup returns, stay quiet and let the page keep showing
       its loading state rather than flashing an error that is about to be
       contradicted. */
    if (macAddress) {
      poll();
    } else if (macResolved) {
      fn(noMacResult());
    }

    return function () {
      var i = listeners.indexOf(fn);
      if (i !== -1) listeners.splice(i, 1);
    };
  };

  /* Kept for commissioning, but no longer rendered anywhere: call it from the
     Web Inspector console to see why a set will not cast. Nothing here should
     be put on screen, since it contains server URLs and raw replies. */
  window.castDiagnostics = function () {
    return {
      server: CAST_SERVER,
      hdmi: CAST_HDMI_PORT,
      mac: macAddress,
      macSource: macSource,
      macReason: macAddress ? 'ok' : macReason,
      onHdmi: showingChromecast,
      plannedUrl: buildUrl(macAddress || '<mac unknown>', true),
      request: lastRequest
    };
  };

  /* A server we cannot reach, or a set whose MAC never resolves, must not be
     left with a stale HDMI window covering the app: nothing would call hide()
     and the television looks frozen until someone power-cycles it. This only
     runs before the first authoritative reply, so once the server has answered
     it owns the decision and a cast that is genuinely running is never cut off. */
  setTimeout(function () {
    if (!hadAuthoritativeReply && showingChromecast !== true) {
      showingChromecast = false;
      showApp();
    }
  }, 5000);

  resolveMac();
})();
