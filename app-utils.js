// ================= APP UTILS =================
const AppUtils = (function() {
  let DEVICE_MAC = "00:00:00:00:00:00";
  let dateInterval = null;

  // ================= DATE & TIME =================
  function updateDateTime(elementId) {
    const now = new Date();
    const el = document.getElementById(elementId);
    if (!el) return;

    el.textContent =
      now.toLocaleDateString('en-US', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      }) +
      " | " +
      now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });
  }

  function initDateTime(elementId) {
    updateDateTime(elementId);
    dateInterval = setInterval(() => updateDateTime(elementId), 60000);
  }

  // ================= MAC ADDRESS =================
  function initMacAddress() {
    try {
      if (typeof tizen !== 'undefined' && tizen.systeminfo) {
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
    fetch(`https://cmt-technologies.net/iptv-cms/api/welcome_api.php?mac_address=${DEVICE_MAC}`)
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
        if (msgEl) msgEl.textContent = "Welcome to Mediclinic Airport Road Hospital.";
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
    initRemoteEnter
  };
})();
