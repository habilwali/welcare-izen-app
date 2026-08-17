// ================= APP UTILS =================
const AppUtils = (function() {
  let DEVICE_MAC = "00:00:00:00:00:00";
  let dateInterval = null;
  let syncInterval = null;
  let timeOffsetMs = 0;
  const TIMEZONE = "Asia/Dubai";
  const LOCAL_API_BASE = "http://10.199.12.11/iptv-cms/api/";
  const SERVER_TIME_URL = `${LOCAL_API_BASE}get_server_time.php`;
  const LOCAL_TIME_URLS = [
    SERVER_TIME_URL,
    `${LOCAL_API_BASE}welcome_api.php?mac_address=00:00:00:00:00:00`
  ];

  function getTizenDateTimeInDubai() {
    try {
      if (typeof tizen === "undefined" || !tizen.time) return null;
      const tz = tizen.time.getCurrentDateTime().toTimezone(TIMEZONE);
      return new Date(
        tz.getFullYear(),
        tz.getMonth(),
        tz.getDate(),
        tz.getHours(),
        tz.getMinutes(),
        tz.getSeconds(),
        tz.getMilliseconds()
      );
    } catch (e) {
      return null;
    }
  }

  function toDubaiTime(date) {
    const utcMs = date.getTime() + date.getTimezoneOffset() * 60000;
    return new Date(utcMs + 4 * 3600000);
  }

  function getNow() {
    if (timeOffsetMs !== 0) {
      return toDubaiTime(new Date(Date.now() + timeOffsetMs));
    }

    const tizenNow = getTizenDateTimeInDubai();
    if (tizenNow) return tizenNow;

    return toDubaiTime(new Date());
  }

  function formatHeaderDateTime(date) {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;

    return `${days[date.getDay()]}, ${String(date.getDate()).padStart(2, "0")} ${months[date.getMonth()]} ${date.getFullYear()} | ${String(hour12).padStart(2, "0")}:${minutes} ${ampm}`;
  }

  function applyLocalTimeOffset(serverMs, startedAt) {
    const elapsed = (Date.now() - startedAt) / 2;
    timeOffsetMs = serverMs - Date.now() + elapsed;
  }

  async function syncFromServerTimeApi(url) {
    const startedAt = Date.now();
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error("time fetch failed");
    const data = await res.json();
    const serverMs = data.timestamp_ms || new Date(data.iso).getTime();
    if (Number.isNaN(serverMs)) throw new Error("invalid server time");
    applyLocalTimeOffset(serverMs, startedAt);
  }

  async function syncFromDateHeader(url) {
    const startedAt = Date.now();
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error("time fetch failed");
    const dateHeader = res.headers.get("Date");
    if (!dateHeader) throw new Error("missing Date header");
    const serverMs = new Date(dateHeader).getTime();
    if (Number.isNaN(serverMs)) throw new Error("invalid Date header");
    applyLocalTimeOffset(serverMs, startedAt);
  }

  async function syncLocalTime() {
    try {
      await syncFromServerTimeApi(SERVER_TIME_URL);
      return;
    } catch (e) {
      // Fall back to Date header sources.
    }

    for (const url of LOCAL_TIME_URLS.slice(1)) {
      try {
        await syncFromDateHeader(url);
        return;
      } catch (e) {
        // Try next local source.
      }
    }

    timeOffsetMs = 0;
  }

  function updateDateTime(elementId) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.textContent = formatHeaderDateTime(getNow());
  }

  function initDateTime(elementId, intervalMs) {
    const refreshMs = intervalMs || 1000;

    if (dateInterval) clearInterval(dateInterval);
    if (syncInterval) clearInterval(syncInterval);

    updateDateTime(elementId);
    dateInterval = setInterval(() => updateDateTime(elementId), refreshMs);

    syncLocalTime().then(() => updateDateTime(elementId));
    syncInterval = setInterval(() => {
      syncLocalTime().then(() => updateDateTime(elementId));
    }, 3600000);
  }

  // ================= MAC ADDRESS =================
  function initMacAddress() {
    try {
      if (typeof tizen !== "undefined" && tizen.systeminfo) {
        setTimeout(() => {
          tizen.systeminfo.getPropertyValue(
            "ETHERNET_NETWORK",
            eth => {
              DEVICE_MAC = eth.macAddress || DEVICE_MAC;
              loadWelcomeAPI();
            },
            () => getWifiMac()
          );
        }, 500);
      } else {
        DEVICE_MAC = "12:12:12:12:12:12";
        loadWelcomeAPI();
      }
    } catch {
      loadWelcomeAPI();
    }
  }

  function getWifiMac() {
    try {
      tizen.systeminfo.getPropertyValue(
        "WIFI_NETWORK",
        wifi => {
          DEVICE_MAC = wifi.macAddress || DEVICE_MAC;
          loadWelcomeAPI();
        },
        () => loadWelcomeAPI()
      );
    } catch {
      loadWelcomeAPI();
    }
  }

  // ================= API LOAD =================
  function loadWelcomeAPI() {
    fetch(`${LOCAL_API_BASE}welcome_api.php?mac_address=${DEVICE_MAC}`)
      .then(res => res.json())
      .then(data => {
        if (data.client_name && data.room_number) {
          const guestEl = document.getElementById("guestInfo");
          if (guestEl) guestEl.textContent = `Welcome ${data.client_name} | Room ${data.room_number}`;
        }
        if (data.welcome_message) {
          const msgEl = document.getElementById("welcomeMessage");
          if (msgEl) msgEl.textContent = data.welcome_message;
        }
      })
      .catch(() => {
        const msgEl = document.getElementById("welcomeMessage");
        if (msgEl) msgEl.textContent = "Welcome to Mediclinic Welcare Hospital.";
      });
  }

  // ================= REMOTE ENTER =================
  function initRemoteEnter(targetUrl) {
    document.addEventListener("keydown", function(e) {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Enter") {
        window.location.href = targetUrl;
      }
    });
  }

  return {
    initDateTime,
    initMacAddress,
    initRemoteEnter,
    syncLocalTime,
    syncServerTime: syncLocalTime,
    formatHeaderDateTime,
    getNow
  };
})();