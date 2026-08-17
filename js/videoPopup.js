// video.js

(function() {
    // 1️⃣ Create CSS dynamically
    const style = document.createElement('style');
    style.innerHTML = `
    #videoPopup {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0,0,0,0.85);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        display: none;
    }
    #videoOverlay {
        position: relative;
        width: 90%;
        max-width: 1400px;
        height: 80%;
        background: black;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 10px;
        overflow: hidden;
        box-shadow: 0 0 30px rgba(0,0,0,0.7);
    }
    #videoOverlay video {
        width: 100%;
        height: 100%;
        object-fit: contain;
        border-radius: 10px;
    }
    #closeVideo {
        position: absolute;
        top: 15px;
        right: 15px;
        font-size: 2rem;
        background: rgba(0,0,0,0.6);
        color: white;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        padding: 5px 12px;
        z-index: 10000;
    }
    #closeVideo:hover { background: rgba(255,0,0,0.8); }
    `;
    document.head.appendChild(style);

    // 2️⃣ Create HTML dynamically
    const popupDiv = document.createElement('div');
    popupDiv.id = 'videoPopup';
    popupDiv.innerHTML = `
        <div id="videoOverlay">
            <button id="closeVideo">✖</button>
            <video id="popupVideo" autoplay muted controls></video>
        </div>
    `;
    document.body.appendChild(popupDiv);

    // 3️⃣ Function to get MAC address
    function getMacAddress(callback) {
        if (typeof tizen !== 'undefined' && tizen.systeminfo) {
            tizen.systeminfo.getPropertyValue("WIFI_NETWORK",
                wifi => callback(wifi.macAddress || "00:00:00:00:00:00"),
                () => callback("00:00:00:00:00:00")
            );
        } else {
            callback("12:12:12:12:12:12"); // default for testing
        }
    }

    // 4️⃣ Show popup video
    function showVideoPopup() {
        getMacAddress(async function(macAddress) {
            const popupKey = 'videoSeen_' + macAddress;
            const apiURL = `https://cmt-technologies.net/iptv/api/get_background_videos.php?mac=${macAddress}`;

            try {
                const res = await fetch(apiURL);
                const data = await res.json();

                if (!data || !data.video_url) return;
                if (localStorage.getItem(popupKey)) return;

                const popup = document.getElementById('videoPopup');
                const video = document.getElementById('popupVideo');
                video.src = data.video_url;
                video.muted = true; 
                video.autoplay = true;
                video.controls = true;

                popup.style.display = 'flex';
                video.play().catch(() => console.log('Autoplay blocked'));

                document.getElementById('closeVideo').onclick = () => {
                    popup.style.display = 'none';
                    video.pause();
                    video.src = '';
                    localStorage.setItem(popupKey, 'true');
                };

                video.onended = () => {
                    popup.style.display = 'none';
                    localStorage.setItem(popupKey, 'true');
                };

                document.addEventListener('keydown', e => {
                    if(e.key === "Backspace" || e.key === "Escape") {
                        popup.style.display = 'none';
                        video.pause();
                        video.src = '';
                        localStorage.setItem(popupKey, 'true');
                    }
                });

            } catch (err) {
                console.error('Video popup error:', err);
            }
        });
    }

    // 5️⃣ Run on page load
    window.addEventListener('load', showVideoPopup);

})();
