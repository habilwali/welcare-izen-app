
        // Global variables
        const API_BASE = 'http://192.168.70.241/iptv-cms/api/';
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
        let previewPlayer = null;
        let isPreviewPlaying = false;

        // Enhanced AVPlayer management
        let previewAVPlayer = null;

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

        // Enhanced channel preview with integrated AVPlayer
        function startChannelPreview(channel) {
            if (!channel || !channel.stream_url) {
                showPreviewPlaceholder();
                return;
            }

            console.log('Starting preview for:', channel.name, channel.stream_url);
            
            // Stop any existing preview
            stopPreview();
            
            // Update channel info
            updateChannelInfo(channel);
            
            // Add visual feedback
            const channelItem = document.querySelector(`[data-index="${currentChannelIndex}"]`);
            if (channelItem) {
                channelItem.classList.add('playing');
            }

            const streamUrl = channel.stream_url;
            
            if (streamUrl.startsWith("udp://@")) {
                // For UDP streams, use AVPlayer for preview
                startUDPPreview(channel, streamUrl);
            } else if (streamUrl.includes('.m3u8') || streamUrl.includes('http')) {
                // Use HTML5 video for HTTP streams
                startVideoPreview(streamUrl);
            } else {
                // Show channel info only
                showChannelInfoOnly(channel);
            }
        }

        // Enhanced UDP preview using AVPlayer
        function startUDPPreview(channel, streamUrl) {
            updatePreviewStatus('loading', 'Loading UDP stream...');
            
            try {
                if (window.webapis && window.webapis.avplay) {
                    // Use the global AVPlayer for preview
                    previewAVPlayer = window.webapis.avplay;
                    
                    // Set up preview-specific listeners
                    previewAVPlayer.setListener({
                        onbufferingstart: function() {
                            console.log('Preview buffering started');
                            updatePreviewStatus('loading', 'Buffering...');
                        },
                        onbufferingprogress: function(percent) {
                            console.log('Preview buffering progress:', percent);
                        },
                        onbufferingcomplete: function() {
                            console.log('Preview buffering complete');
                            updatePreviewStatus('playing', 'Live Preview');
                        },
                        oncurrentplaytime: function(time) {
                            // Preview is playing successfully
                            if (!isPreviewPlaying) {
                                isPreviewPlaying = true;
                                updatePreviewStatus('playing', 'Live Preview');
                            }
                        },
                        onerror: function(eventType) {
                            console.error('Preview AVPlayer error:', eventType);
                            updatePreviewStatus('error', 'Preview unavailable');
                            // Fall back to channel info display
                            showChannelInfoOnly(channel);
                        },
                        onevent: function(eventType, eventData) {
                            console.log('Preview AVPlayer event:', eventType, eventData);
                        },
                        onstreamcompleted: function() {
                            console.log('Preview stream completed');
                            updatePreviewStatus('error', 'Stream ended');
                            showChannelInfoOnly(channel);
                        }
                    });

                    // Stop any existing preview playback
                    try {
                        previewAVPlayer.stop();
                        previewAVPlayer.close();
                    } catch (e) {
                        console.log('No existing preview to stop');
                    }

                    // Configure preview area dimensions
                    const previewArea = document.getElementById('preview-area');
                    const rect = previewArea.getBoundingClientRect();
                    
                    // Open and prepare the stream for preview
                    previewAVPlayer.open(streamUrl);
                    previewAVPlayer.setDisplayRect(
                        Math.round(rect.left), 
                        Math.round(rect.top), 
                        Math.round(rect.width), 
                        Math.round(rect.height)
                    );
                    
                    previewAVPlayer.prepareAsync(
                        function() {
                            console.log('Preview prepared successfully');
                            try {
                                previewAVPlayer.play();
                                
                                // Show preview player
                                document.getElementById('preview-placeholder').style.display = 'none';
                                document.getElementById('preview-video').style.display = 'none';
                                document.getElementById('preview-avplayer').style.display = 'block';
                                
                                updatePreviewStatus('playing', 'Live Preview');
                                isPreviewPlaying = true;
                                
                                console.log('UDP preview playing successfully');
                            } catch (playError) {
                                console.error('Error starting preview playback:', playError);
                                updatePreviewStatus('error', 'Preview failed');
                                showChannelInfoOnly(channel);
                            }
                        },
                        function(error) {
                            console.error("Preview prepare error:", error);
                            updatePreviewStatus('error', 'Preview unavailable');
                            // Fall back to channel info display
                            showChannelInfoOnly(channel);
                        }
                    );
                    
                } else {
                    console.warn("AVPlayer API not available for preview");
                    updatePreviewStatus('error', 'Preview not supported');
                    showChannelInfoOnly(channel);
                }
            } catch (error) {
                console.error("Error initializing preview AVPlayer:", error);
                updatePreviewStatus('error', 'Preview error');
                showChannelInfoOnly(channel);
            }
        }

        // Start HTML5 video preview for HTTP streams
        function startVideoPreview(streamUrl) {
            const previewVideo = document.getElementById('preview-video');
            
            updatePreviewStatus('loading', 'Loading stream...');
            
            // Show video element
            document.getElementById('preview-placeholder').style.display = 'none';
            document.getElementById('preview-avplayer').style.display = 'none';
            previewVideo.style.display = 'block';
            
            previewVideo.src = streamUrl;
            previewVideo.load();
            
            previewVideo.addEventListener('loadstart', () => {
                console.log('HTTP video preview started');
                updatePreviewStatus('loading', 'Loading...');
            });
            
            previewVideo.addEventListener('playing', () => {
                updatePreviewStatus('playing', 'Live Preview');
                isPreviewPlaying = true;
            });
            
            previewVideo.addEventListener('error', () => {
                console.error('Video preview error');
                updatePreviewStatus('error', 'Preview failed');
                showPreviewPlaceholder();
            });
        }

        // Show channel info only (fallback for UDP when preview fails)
        function showChannelInfoOnly(channel) {
            document.getElementById('preview-placeholder').style.display = 'none';
            document.getElementById('preview-video').style.display = 'none';
            document.getElementById('preview-avplayer').style.display = 'none';
            
            // Update channel description with UDP indicator
            const channelDescription = document.getElementById('channel-description');
            channelDescription.innerHTML = `
                <div class="udp-preview-indicator">
                    <div class="udp-icon">📡</div>
                    <div>UDP Live Stream Ready</div>
                    <div style="font-size: 14px; margin-top: 10px; opacity: 0.8;">Press ENTER to watch in fullscreen</div>
                </div>
            `;
            
            updatePreviewStatus('ready', 'Ready to play');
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

        // Update preview status indicator
        function updatePreviewStatus(status, message) {
            const statusElement = document.getElementById('preview-status');
            statusElement.className = `preview-status ${status}`;
            statusElement.textContent = message;
            statusElement.style.display = 'block';
        }

        // Show preview placeholder
        function showPreviewPlaceholder() {
            document.getElementById('preview-placeholder').style.display = 'block';
            document.getElementById('preview-video').style.display = 'none';
            document.getElementById('preview-avplayer').style.display = 'none';
            document.getElementById('channel-info').style.display = 'none';
            document.getElementById('preview-status').style.display = 'none';
            isPreviewPlaying = false;
        }

        // Enhanced preview stop function
        function stopPreview() {
            // Stop HTML5 video
            const previewVideo = document.getElementById('preview-video');
            if (previewVideo) {
                previewVideo.pause();
                previewVideo.src = '';
            }
            
            // Stop AVPlayer preview
            if (previewAVPlayer && isPreviewPlaying) {
                try {
                    previewAVPlayer.stop();
                    previewAVPlayer.close();
                    console.log('Preview AVPlayer stopped');
                } catch (e) {
                    console.log('Error stopping preview:', e);
                }
            }
            
            isPreviewPlaying = false;
            previewAVPlayer = null;
        }

        // Enhanced fullscreen playback using sessionStorage
        function playChannelFullscreen(streamUrl) {
            if (!streamUrl) {
                showError('No stream URL available for this channel');
                return;
            }

            console.log('Opening fullscreen player for:', streamUrl);
            
            // Stop preview first
            stopPreview();
            
            // Store stream URL in sessionStorage for fullscreen player
            sessionStorage.setItem('currentStreamUrl', streamUrl);
            
            // Navigate to fullscreen player
            window.location.href = 'fullscreen-player.html';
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

            // Back button handling
            if (keyCode === 10009 || key === 'Backspace' || keyCode === 461) {
                stopPreview();
                window.location.href = 'home.html';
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
            setTimeout(() => {
                currentSection = 'categories';
                updateFocusDisplay();
            }, 500);
        });

        // Handle visibility change
        document.addEventListener('visibilitychange', function() {
            if (!document.hidden) {
                setTimeout(() => {
                    updateFocusDisplay();
                    if (channels[currentChannelIndex]) {
                        startChannelPreview(channels[currentChannelIndex]);
                    }
                }, 200);
            } else {
                // Stop preview when page becomes hidden
                stopPreview();
            }
        });

        // Clean up on page unload
        window.addEventListener('beforeunload', function() {
            stopPreview();
        });
    