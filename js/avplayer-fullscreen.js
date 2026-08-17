<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script type='text/javascript' src='$B2BAPIS/b2bapis/b2bavplay.js'></script>
    <title>Live TV Channels - Mediclinic</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Arial', sans-serif;
            background: url('imgs/newbg.webp') no-repeat center center / cover;
            height: 100vh;
            overflow: hidden;
            color: #333;
        }

        /* Top Bar */
        .top-bar {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            padding: 15px 30px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            z-index: 100;
            background: rgba(255, 255, 255, 0.98);
            backdrop-filter: blur(15px);
            border-bottom: 3px solid #0094d4;
            height: 85px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }

        .header-left {
            display: flex;
            flex-direction: column;
        }

        .welcome-text {
            font-size: 20px;
            color: #333;
            margin-bottom: 5px;
            font-weight: 700;
        }

        .date-time {
            font-size: 16px;
            color: #666;
            font-weight: 500;
        }

        .temperature {
            margin-left: 15px;
            font-weight: bold;
            color: #0094d4;
            font-size: 18px;
        }

        .header-right {
            display: flex;
            align-items: center;
        }

        .logo {
            height: 55px;
            width: auto;
            margin-right: 20px;
        }

        .hospital-name {
            font-size: 20px;
            font-weight: bold;
            color: #0094d4;
        
            text-align: right;
            line-height: 1.3;
        }

        /* Category Tabs */
        .category-tabs {
            position: fixed;
            top: 85px;
            left: 0;
            right: 0;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            display: flex;
            height: 65px;
            border-bottom: 2px solid #e0e0e0;
            z-index: 90;
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
        }

        .category-tab {
            padding: 20px 25px;
            background: #f5f5f5;
            color: #666;
            cursor: pointer;
            border: none;
            font-size: 17px;
            font-weight: 600;
            transition: all 0.3s ease;
            outline: none;
            border-right: 2px solid #ddd;
            flex: 1;
            text-align: center;
            position: relative;
        }

        .category-tab:hover {
            background: rgba(0, 148, 212, 0.1);
            color: #0094d4;
        }

        .category-tab.active {
            background: #0094d4;
            color: white;
            transform: translateY(-3px);
            box-shadow: 0 6px 15px rgba(0, 148, 212, 0.4);
            border-bottom: 4px solid #fff;
        }

        .category-tab.focused {
            outline: 4px solid #00ff00;
            outline-offset: 2px;
            background: #0094d4;
            color: white;
        }

        /* Main Content */
        .main-content {
            position: fixed;
            top: 150px;
            left: 0;
            right: 0;
            bottom: 0;
            display: flex;
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(5px);
        }

        /* Channel List */
        .channel-sidebar {
            width: 380px;
            background: rgba(248, 248, 248, 0.98);
            backdrop-filter: blur(15px);
            border-right: 3px solid #0094d4;
            overflow-y: auto;
            padding: 15px 0;
            box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
        }

        .channel-item {
            padding: 20px 30px;
            border-bottom: 1px solid #e0e0e0;
            cursor: pointer;
            background: rgba(255, 255, 255, 0.95);
            margin: 4px 15px;
            border-radius: 12px;
            transition: all 0.3s ease;
            outline: none;
            font-size: 18px;
            font-weight: 600;
            color: #333;
            position: relative;
            border-left: 5px solid transparent;
        }

        .channel-item:hover {
            background: rgba(0, 148, 212, 0.1);
            transform: translateX(8px);
            border-left-color: #0094d4;
        }

        .channel-item.selected {
            background: #0094d4;
            color: white;
            transform: translateX(15px);
            box-shadow: 0 6px 20px rgba(0, 148, 212, 0.5);
            border-left-color: #fff;
            outline: 4px solid #00ff00;
            outline-offset: 2px;
        }

        .channel-item.playing {
            background: linear-gradient(135deg, #0094d4, #00c2ff);
            color: white;
            animation: playingPulse 2s infinite;
        }

        @keyframes playingPulse {
            0%, 100% { box-shadow: 0 6px 20px rgba(0, 148, 212, 0.5); }
            50% { box-shadow: 0 8px 25px rgba(0, 194, 255, 0.7); }
        }

        /* Preview Area */
        .preview-area {
            flex: 1;
            background: rgba(0, 0, 0, 0.95);
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            border-radius: 20px;
            margin: 20px;
            overflow: hidden;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }

        .preview-video {
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: 20px;
            background: #000;
        }

        .preview-placeholder {
            text-align: center;
            color: #fff;
            font-size: 24px;
            padding: 40px;
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            z-index: 5;
        }

        .channel-info-overlay {
            position: absolute;
            bottom: 30px;
            left: 30px;
            right: 30px;
            background: rgba(0, 0, 0, 0.85);
            color: white;
            padding: 25px;
            border-radius: 15px;
            backdrop-filter: blur(15px);
            border: 2px solid rgba(255, 255, 255, 0.2);
            z-index: 10;
        }

        .channel-name {
            font-size: 28px;
            font-weight: bold;
            margin-bottom: 10px;
            color: #00c2ff;
        }

        .channel-description {
            font-size: 18px;
            opacity: 0.9;
            margin-bottom: 15px;
        }

        .play-instruction {
            font-size: 16px;
            color: #00ff00;
            font-weight: bold;
            animation: blink 1.5s infinite;
        }

        @keyframes blink {
            0%, 50% { opacity: 1; }
            51%, 100% { opacity: 0.5; }
        }

        .live-indicator {
            position: absolute;
            top: 30px;
            right: 30px;
            background: #ff4444;
            color: white;
            padding: 8px 15px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: bold;
            animation: livePulse 2s infinite;
            z-index: 10;
        }

        @keyframes livePulse {
            0%, 100% { background: #ff4444; }
            50% { background: #ff6666; }
        }

        .udp-preview-indicator {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            text-align: center;
            color: #00c2ff;
            font-size: 20px;
            z-index: 15;
        }

        .udp-icon {
            font-size: 48px;
            margin-bottom: 15px;
            animation: pulse 2s infinite;
        }

        @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.6; }
        }

        /* Loading Overlay */
        .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            display: none;
            justify-content: center;
            align-items: center;
            color: white;
            font-size: 24px;
            z-index: 1000;
            backdrop-filter: blur(10px);
        }

        .loading-content {
            text-align: center;
        }

        .loading-spinner {
            border: 6px solid #f3f3f3;
            border-top: 6px solid #0094d4;
            border-radius: 50%;
            width: 60px;
            height: 60px;
            animation: spin 1s linear infinite;
            margin: 0 auto 20px;
        }

        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }

        /* Error message */
        .error-message {
            background: rgba(220, 53, 69, 0.95);
            color: white;
            padding: 20px;
            border-radius: 12px;
            margin: 15px;
            text-align: center;
            backdrop-filter: blur(10px);
            font-size: 16px;
            font-weight: 600;
        }

        /* Language Switch */
        .language-switch {
            position: fixed;
            bottom: 30px;
            left: 30px;
            background: rgba(0, 0, 0, 0.8);
            color: #fff;
            padding: 12px 20px;
            font-size: 16px;
            border-radius: 25px;
            backdrop-filter: blur(10px);
            z-index: 50;
            border: 2px solid rgba(255, 255, 255, 0.2);
        }

        /* Navigation hints */
        .navigation-hints {
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 15px 20px;
            border-radius: 15px;
            font-size: 14px;
            backdrop-filter: blur(10px);
            z-index: 50;
            border: 2px solid rgba(255, 255, 255, 0.2);
        }

        .hint-line {
            margin: 3px 0;
        }

        /* Scrollbar styling */
        .channel-sidebar::-webkit-scrollbar {
            width: 12px;
        }

        .channel-sidebar::-webkit-scrollbar-track {
            background: rgba(241, 241, 241, 0.5);
            border-radius: 6px;
        }

        .channel-sidebar::-webkit-scrollbar-thumb {
            background: rgba(0, 148, 212, 0.8);
            border-radius: 6px;
        }

        .channel-sidebar::-webkit-scrollbar-thumb:hover {
            background: rgba(0, 148, 212, 1);
        }
    </style>
</head>
<body>
    <!-- Loading Overlay -->
    <div id="loading-overlay" class="loading-overlay">
        <div class="loading-content">
            <div class="loading-spinner"></div>
            <div id="loading-text">Loading video stream...</div>
        </div>
    </div>

    <!-- Top Bar -->
    <div class="top-bar">
        <div class="header-left">
            <div class="welcome-text" id="guestInfo">Welcome Guest | Room ----</div>
            <div class="date-time">
                <span id="current-date">Loading...</span>
                <span class="temperature">🌡️ 32°C</span>
            </div>
        </div>
        <div class="header-right">
            <img class="logo" src="imgs/welcare.png" alt="Mediclinic Logo" />
            <div class="hospital-name">MEDICLINIC<br><small>CITY HOSPITAL</small></div>
        </div>
    </div>

    <!-- Category Tabs -->
    <div class="category-tabs" id="category-tabs">
        <!-- Categories will be loaded here -->
    </div>

    <!-- Main Content -->
    <div class="main-content">
        <!-- Channel List -->
        <div class="channel-sidebar">
            <div id="channel-list">
                <!-- Channels will be loaded here -->
            </div>
        </div>

        <!-- Preview Area -->
        <div class="preview-area" id="preview-area">
            <!-- Preview Video Player for HTTP streams only -->
            <video id="preview-video" class="preview-video" muted autoplay style="display: none;"></video>
            
            <!-- Default Placeholder -->
            <div class="preview-placeholder" id="preview-placeholder">
                <div style="font-size: 48px; margin-bottom: 20px;">📺</div>
                <div style="font-size: 24px;">Select a channel to start watching</div>
                <div style="font-size: 16px; margin-top: 15px; opacity: 0.7;">⬅️➡️ Categories | ⬆️⬇️ Channels</div>
            </div>
            
            <!-- Channel Info Overlay -->
            <div class="channel-info-overlay" id="channel-info" style="display: none;">
                <div class="live-indicator">🔴 LIVE</div>
                <div class="channel-name" id="channel-name">Channel Name</div>
                <div class="channel-description" id="channel-description">Channel Description</div>
                <div class="play-instruction">Press ENTER for fullscreen</div>
            </div>
        </div>
    </div>

    <!-- Language Switch -->
    <div class="language-switch">English / عربي</div>

    <!-- Navigation Hints -->
    <div class="navigation-hints">
        <div class="hint-line">⬅️➡️ Categories</div>
        <div class="hint-line">⬆️⬇️ Channels</div>
        <div class="hint-line">🔘 Fullscreen</div>
        <div class="hint-line">🔙 Back/Exit</div>
    </div>

    <!-- Fullscreen AVPlayer - exactly like your working code -->
    <object id="av-player" type="application/avplayer" style="display: none; position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; z-index: 2500;"></object>

    <script>
        // Global variables
        const API_BASE = 'https://cmt-technologies.net/iptv/api/';
        let MAC_ADDRESS = '00:00:00:00:00:00';
        
        let categories = [];
        let channels = [];
        let currentSection = 'categories';
        let currentCategoryIndex = 0;
        let currentChannelIndex = 0;
        let selectedCategory = null;
        let guestData = null;
        let isPlaying = false;
        let currentStream = null;

        // MAC Address Detection Function
        function getMacAddress(callback) {
            try {
                if (typeof tizen !== 'undefined' && tizen.systeminfo) {
                    tizen.systeminfo.getPropertyValue("ETHERNET_NETWORK",
                        function (ethernet) {
                            if (ethernet.macAddress) {
                                callback(ethernet.macAddress);
                            } else {
                                tizen.systeminfo.getPropertyValue("WIFI_NETWORK",
                                    function (wifi) {
                                        callback(wifi.macAddress || "00:00:00:00:00:00");
                                    },
                                    function () {
                                        callback("00:00:00:00:00:00");
                                    }
                                );
                            }
                        },
                        function () {
                            tizen.systeminfo.getPropertyValue("WIFI_NETWORK",
                                function (wifi) {
                                    callback(wifi.macAddress || "00:00:00:00:00:00");
                                },
                                function () {
                                    callback("00:00:00:00:00:00");
                                }
                            );
                        }
                    );
                } else {
                    console.warn("Tizen API not available, using default MAC");
                    callback("12:12:12:12:12:12");
                }
            } catch (e) {
                console.error("MAC Address detection error:", e.message);
                callback("12:12:12:12:12:12");
            }
        }

        // Initialize app
        document.addEventListener('DOMContentLoaded', function() {
            updateDateTime();
            setInterval(updateDateTime, 60000);
            
            getMacAddress(function(macAddress) {
                MAC_ADDRESS = macAddress;
                console.log("Detected MAC Address:", MAC_ADDRESS);
                loadGuestData();
                loadCategories();
            });
        });

        // Load guest data
        async function loadGuestData() {
            try {
                const response = await fetch(`http://192.168.70.237/iptv-cms/api/welcome_api.php?mac_address=${MAC_ADDRESS}`);
                const data = await response.json();
                guestData = data;
                
                if (data && data.room_number) {
                    document.getElementById("guestInfo").textContent = `Welcome to ${data.client_name || 'Mediclinic'} | Room ${data.room_number}`;
                }
            } catch (error) {
                console.error('Error loading guest data:', error);
            }
        }

        // Update date and time
        function updateDateTime() {
            const now = new Date();
            const options = { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            };
            document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', options);
        }

        // Load categories from API
        async function loadCategories() {
            showLoading(true, 'Loading categories...');
            try {
                const response = await fetch(`${API_BASE}/getPackages.php?mac=${MAC_ADDRESS}`);
                const data = await response.json();
                categories = data.packages || [];
                renderCategories();
                
                if (categories.length > 0) {
                    await selectCategory(0);
                    setTimeout(() => {
                        currentSection = 'categories';
                        updateFocusDisplay();
                    }, 100);
                }
            } catch (error) {
                console.error('Error loading categories:', error);
                showError('Failed to load categories. Please check your connection.');
            } finally {
                showLoading(false);
            }
        }

        // Render category tabs
        function renderCategories() {
            const tabsContainer = document.getElementById('category-tabs');
            tabsContainer.innerHTML = categories.map((category, index) => `
                <button class="category-tab" 
                        data-index="${index}" 
                        data-category-id="${category.id}">
                    ${category.name}
                </button>
            `).join('');
        }

        // Select category and load channels
        async function selectCategory(index) {
            if (index < 0 || index >= categories.length) return;

            currentCategoryIndex = index;
            selectedCategory = categories[index];

            // Update category UI
            document.querySelectorAll('.category-tab').forEach((tab, i) => {
                tab.classList.remove('active');
                if (i === index) {
                    tab.classList.add('active');
                }
            });

            // Load channels for this category
            await loadChannels(selectedCategory.id);
        }

        // Load channels from API
        async function loadChannels(categoryId) {
            showLoading(true, 'Loading channels...');
            try {
                const response = await fetch(`${API_BASE}/getChannels.php?category_id=${categoryId}`);
                const data = await response.json();
                channels = data.channels || [];
                renderChannels();
                
                if (channels.length > 0) {
                    currentChannelIndex = 0;
                    selectChannel(0);
                }
            } catch (error) {
                console.error('Error loading channels:', error);
                showError('Failed to load channels for this category.');
            } finally {
                showLoading(false);
            }
        }

        // Render channel list
        function renderChannels() {
            const channelList = document.getElementById('channel-list');
            if (channels.length === 0) {
                channelList.innerHTML = '<div class="error-message">No channels available in this category</div>';
                return;
            }

            channelList.innerHTML = channels.map((channel, index) => `
                <div class="channel-item" 
                     data-index="${index}"
                     data-stream="${channel.stream_url}">
                    ${channel.name}
                </div>
            `).join('');
        }

        // Select channel and start preview
        function selectChannel(index) {
            if (index < 0 || index >= channels.length) return;

            currentChannelIndex = index;
            
            // Update channel UI
            document.querySelectorAll('.channel-item').forEach((item, i) => {
                item.classList.remove('selected', 'playing');
                if (i === index) {
                    item.classList.add('selected');
                    item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
            });

            // Start preview
            const channel = channels[index];
            if (channel) {
                startChannelPreview(channel);
            }
        }

        // Update focus display
        function updateFocusDisplay() {
            // Clear all focus states
            document.querySelectorAll('.category-tab').forEach(tab => {
                tab.classList.remove('focused');
            });
            document.querySelectorAll('.channel-item').forEach(item => {
                item.classList.remove('selected');
            });

            if (currentSection === 'categories') {
                // Focus current category
                const categoryTabs = document.querySelectorAll('.category-tab');
                if (categoryTabs[currentCategoryIndex]) {
                    categoryTabs[currentCategoryIndex].classList.add('focused');
                }
            } else if (currentSection === 'channels') {
                // Focus current channel
                selectChannel(currentChannelIndex);
            }
        }

        // Start channel preview - FIXED for UDP
        function startChannelPreview(channel) {
            if (!channel || !channel.stream_url) {
                showPreviewPlaceholder();
                return;
            }

            console.log('Starting preview for:', channel.name, channel.stream_url);
            
            // Update channel info
            updateChannelInfo(channel);
            
            // Add visual feedback
            const channelItem = document.querySelector(`[data-index="${currentChannelIndex}"]`);
            if (channelItem) {
                channelItem.classList.add('playing');
            }

            // Stop any existing preview
            stopPreview();

            const streamUrl = channel.stream_url;
            
            if (streamUrl.startsWith("udp://@")) {
                // For UDP streams, show channel info only (no preview video)
                // AVPlayer doesn't work well in small preview areas
                showUDPPreview(channel);
            } else if (streamUrl.includes('.m3u8') || streamUrl.includes('http')) {
                // Use HTML5 video for HTTP streams
                startVideoPreview(streamUrl);
            } else {
                // Show channel info only
                showPreviewPlaceholder();
            }
        }

        // Show UDP preview with channel info (no actual video)
        function showUDPPreview(channel) {
            document.getElementById('preview-placeholder').style.display = 'none';
            document.getElementById('preview-video').style.display = 'none';
            
            // Show channel info with UDP indicator
            const channelInfo = document.getElementById('channel-info');
            const channelName = document.getElementById('channel-name');
            const channelDescription = document.getElementById('channel-description');
            
            channelName.textContent = channel.name;
            channelDescription.innerHTML = `
                <div class="udp-preview-indicator">
                    <div class="udp-icon">📡</div>
                    <div>UDP Live Stream Ready</div>
                    <div style="font-size: 14px; margin-top: 10px; opacity: 0.8;">Press ENTER to watch in fullscreen</div>
                </div>
            `;
            channelInfo.style.display = 'block';
            
            console.log('UDP preview ready for:', channel.name);
        }

        // Start HTML5 video preview for HTTP streams
        function startVideoPreview(streamUrl) {
            const previewVideo = document.getElementById('preview-video');
            
            // Show video element
            document.getElementById('preview-placeholder').style.display = 'none';
            previewVideo.style.display = 'block';
            
            previewVideo.src = streamUrl;
            previewVideo.load();
            
            previewVideo.addEventListener('loadstart', () => {
                console.log('HTTP video preview started');
            });
            
            previewVideo.addEventListener('error', () => {
                console.error('Video preview error');
                showPreviewPlaceholder();
            });
        }

        // Update channel info overlay
        function updateChannelInfo(channel) {
            const channelInfo = document.getElementById('channel-info');
            const channelName = document.getElementById('channel-name');
            const channelDescription = document.getElementById('channel-description');
            
            channelName.textContent = channel.name;
            channelDescription.textContent = channel.description || 'Live TV Channel - High Quality Stream';
            channelInfo.style.display = 'block';
        }

        // Show preview placeholder
        function showPreviewPlaceholder() {
            document.getElementById('preview-placeholder').style.display = 'block';
            document.getElementById('preview-video').style.display = 'none';
            document.getElementById('channel-info').style.display = 'none';
        }

        // Stop preview
        function stopPreview() {
            const previewVideo = document.getElementById('preview-video');
            if (previewVideo) {
                previewVideo.pause();
                previewVideo.src = '';
            }
        }

        // Play channel in fullscreen - EXACTLY like your working AVPlayer code
        function playChannelFullscreen(streamUrl) {
            if (!streamUrl) {
                showError('No stream URL available for this channel');
                return;
            }

            console.log('Playing channel fullscreen:', streamUrl);
            showLoading(true, 'Loading video stream...');

            // Stop preview first
            stopPreview();

            if (streamUrl.startsWith("udp://@")) {
                // Use AVPlayer for UDP streams - CORRECTED implementation
                try {
                    if (window.webapis && window.webapis.avplay) {
                        const avPlayer = window.webapis.avplay;
                        
                        console.log('Initializing AVPlayer for UDP stream:', streamUrl);
                        
                        // Set up event listeners first
                        avPlayer.setListener({
                            onbufferingstart: function() {
                                console.log('AVPlayer buffering started');
                            },
                            onbufferingprogress: function(percent) {
                                console.log('AVPlayer buffering progress:', percent);
                            },
                            onbufferingcomplete: function() {
                                console.log('AVPlayer buffering complete');
                            },
                            oncurrentplaytime: function(time) {
                                // Playing successfully
                            },
                            onerror: function(eventType) {
                                console.error('AVPlayer error:', eventType);
                                showError("Failed to play UDP stream. Error: " + eventType);
                                showLoading(false);
                                // Return to main interface
                                document.getElementById("av-player").style.display = "none";
                                document.body.style.display = 'block';
                                isPlaying = false;
                                if (channels[currentChannelIndex]) {
                                    startChannelPreview(channels[currentChannelIndex]);
                                }
                            },
                            onevent: function(eventType, eventData) {
                                console.log('AVPlayer event:', eventType, eventData);
                            }
                        });

                        // Stop any existing playback
                        try {
                            avPlayer.stop();
                            avPlayer.close();
                        } catch (e) {
                            console.log('No existing playback to stop');
                        }

                        // Open and prepare the stream
                        avPlayer.open(streamUrl);
                        avPlayer.setDisplayRect(0, 0, window.innerWidth, window.innerHeight);
                        
                        avPlayer.prepareAsync(
                            function() {
                                console.log('AVPlayer prepared successfully');
                                try {
                                    avPlayer.play();
                                    showLoading(false);
                                    
                                    // Hide main interface and show fullscreen player
                                    document.body.style.display = 'none';
                                    document.getElementById("av-player").style.display = "block";
                                    isPlaying = true;
                                    currentStream = streamUrl;
                                    
                                    console.log('UDP stream playing successfully');
                                } catch (playError) {
                                    console.error('Error starting playback:', playError);
                                    showError("Failed to start UDP stream playback");
                                    showLoading(false);
                                }
                            },
                            function(error) {
                                console.error("AVPlayer prepare error:", error);
                                showError("Failed to prepare UDP stream. Please try another channel.");
                                showLoading(false);
                                // Restart preview
                                if (channels[currentChannelIndex]) {
                                    startChannelPreview(channels[currentChannelIndex]);
                                }
                            }
                        );
                        
                    } else {
                        console.error("AVPlayer API is not available.");
                        showError("AVPlayer API is not supported on this device.");
                        showLoading(false);
                    }
                } catch (error) {
                    console.error("Error initializing AVPlayer:", error);
                    showError("An error occurred while playing the UDP stream: " + error.message);
                    showLoading(false);
                }
            } else {
                // For HTTP streams, redirect to external player
                showLoading(false);
                window.location.href = `live-player.html?stream=${encodeURIComponent(streamUrl)}`;
            }
        }

        // Stop fullscreen playback
        function stopFullscreenPlayback() {
            console.log('Stopping fullscreen playback');
            try {
                if (window.webapis && window.webapis.avplay && isPlaying) {
                    window.webapis.avplay.stop();
                    window.webapis.avplay.close();
                    console.log('AVPlayer stopped and closed');
                }
            } catch (e) {
                console.log('Error stopping fullscreen player:', e);
            }
            
            // Hide fullscreen player
            document.getElementById("av-player").style.display = "none";
            document.body.style.display = 'block';
            
            isPlaying = false;
            currentStream = null;
            
            // Restart preview and focus
            setTimeout(() => {
                if (channels[currentChannelIndex]) {
                    startChannelPreview(channels[currentChannelIndex]);
                }
                updateFocusDisplay();
            }, 200);
        }

        // Debug function to test AVPlayer availability
        function testAVPlayer() {
            console.log('Testing AVPlayer availability...');
            console.log('window.webapis:', typeof window.webapis);
            if (window.webapis) {
                console.log('window.webapis.avplay:', typeof window.webapis.avplay);
                if (window.webapis.avplay) {
                    console.log('AVPlayer methods available:', Object.getOwnPropertyNames(window.webapis.avplay));
                }
            }
            console.log('Tizen platform:', typeof tizen);
        }

        // Remote control navigation
        document.addEventListener('keydown', function(event) {
            const keyCode = event.keyCode;
            const key = event.key;

            console.log('Key pressed:', key, 'KeyCode:', keyCode, 'Current section:', currentSection);

            // Prevent default for navigation keys
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(key) || 
                keyCode === 10009 || keyCode === 461) {
                event.preventDefault();
            }

            // Back button handling - exactly like your AVPlayer code
            if (keyCode === 10009 || key === 'Backspace' || keyCode === 461) {
                if (isPlaying) {
                    stopFullscreenPlayback();
                } else {
                    window.location.href = 'index.html';
                }
                return;
            }

            // If playing fullscreen, only handle back button
            if (isPlaying) {
                return;
            }

            // Navigation Logic
            switch (key) {
                case 'ArrowLeft':
                    // Navigate categories left
                    if (currentCategoryIndex > 0) {
                        selectCategory(currentCategoryIndex - 1);
                        currentSection = 'categories';
                        updateFocusDisplay();
                    }
                    break;

                case 'ArrowRight':
                    // Navigate categories right
                    if (currentCategoryIndex < categories.length - 1) {
                        selectCategory(currentCategoryIndex + 1);
                        currentSection = 'categories';
                        updateFocusDisplay();
                    }
                    break;

                case 'ArrowUp':
                    if (currentSection === 'channels') {
                        // Navigate channels up
                        if (currentChannelIndex > 0) {
                            selectChannel(currentChannelIndex - 1);
                        }
                    } else {
                        // From categories, go to channels
                        currentSection = 'channels';
                        updateFocusDisplay();
                    }
                    break;

                case 'ArrowDown':
                    if (currentSection === 'categories') {
                        // From categories, go to channels
                        currentSection = 'channels';
                        updateFocusDisplay();
                    } else if (currentSection === 'channels') {
                        // Navigate channels down
                        if (currentChannelIndex < channels.length - 1) {
                            selectChannel(currentChannelIndex + 1);
                        }
                    }
                    break;

                case 'Enter':
                    if (currentSection === 'channels' && channels[currentChannelIndex]) {
                        playChannelFullscreen(channels[currentChannelIndex].stream_url);
                    } else if (currentSection === 'categories') {
                        // Move to channels when pressing enter on category
                        currentSection = 'channels';
                        updateFocusDisplay();
                    }
                    break;
            }
        });

        // Utility functions
        function showLoading(show, message = 'Loading video stream...') {
            const overlay = document.getElementById('loading-overlay');
            const loadingText = document.getElementById('loading-text');
            
            if (show) {
                loadingText.textContent = message;
                overlay.style.display = 'flex';
            } else {
                overlay.style.display = 'none';
            }
        }

        function showError(message) {
            console.error('Error:', message);
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.textContent = message;
            errorDiv.style.position = 'fixed';
            errorDiv.style.top = '50%';
            errorDiv.style.left = '50%';
            errorDiv.style.transform = 'translate(-50%, -50%)';
            errorDiv.style.zIndex = '1001';
            errorDiv.style.maxWidth = '500px';
            
            document.body.appendChild(errorDiv);
            
            setTimeout(() => {
                if (errorDiv.parentNode) {
                    errorDiv.parentNode.removeChild(errorDiv);
                }
            }, 3000);
        }

        // Initialize focus when page loads
        window.addEventListener('load', function() {
            testAVPlayer();
            setTimeout(() => {
                currentSection = 'categories';
                updateFocusDisplay();
            }, 500);
        });

        // Handle visibility change
        document.addEventListener('visibilitychange', function() {
            if (!document.hidden && !isPlaying) {
                setTimeout(() => {
                    updateFocusDisplay();
                    if (channels[currentChannelIndex]) {
                        startChannelPreview(channels[currentChannelIndex]);
                    }
                }, 200);
            }
        });
    </script>
</body>
</html>