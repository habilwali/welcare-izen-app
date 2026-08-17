document.addEventListener('keydown', (event) => {
    console.log('Key pressed:', event.key); // Debugging - Logs key name
    console.log('Key Code:', event.keyCode); // Logs key code
    console.log('Event Object:', event); // Logs full event details

    const focusableSelectors = 'button,a,.city-button, button, video,.city-button .main-content, .sidebar-item active, .category, input, #city-list, .city-panel, textarea, select, [tabindex]:not([tabindex="-1"]):not(img)';
    const focusableElements = document.querySelectorAll(focusableSelectors);
    const focusableArray = Array.from(focusableElements);

    let currentIndex = focusableArray.findIndex(item => document.activeElement === item);

    const getNextHorizontalElement = (direction) => {
        const currentElement = focusableArray[currentIndex];
        if (!currentElement) return null;

        const currentRect = currentElement.getBoundingClientRect();
        const sameRowElements = focusableArray
Monday, August 4, 2025 | 11:45 AM
Logo
Hospital Information
Comprehensive Cancer Center
Breast Center
.filter(item => {
            const itemRect = item.getBoundingClientRect();
            return Math.abs(itemRect.top - currentRect.top) < currentRect.height;
        });

        const currentRowIndex = sameRowElements.findIndex(item => currentElement === item);

        if (direction === 'Right' && currentRowIndex < sameRowElements.length - 1) {
            return sameRowElements[currentRowIndex + 1];
        } else if (direction === 'Left' && currentRowIndex > 0) {
            return sameRowElements[currentRowIndex - 1];
        }
        return null;
    };

    if (event.key === 'ArrowDown') {
        event.preventDefault();
        const nextIndex = (currentIndex + 1) % focusableArray.length;
        focusableArray[nextIndex].focus();
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        const prevIndex = (currentIndex - 1 + focusableArray.length) % focusableArray.length;
        focusableArray[prevIndex].focus();
    } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        const nextElement = getNextHorizontalElement('Right');
        if (nextElement) nextElement.focus();
    } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        const prevElement = getNextHorizontalElement('Left');
        if (prevElement) prevElement.focus();
    } else if (event.key === 'Enter' || event.key === 'OK') {
        event.preventDefault();
        if (currentIndex !== -1) focusableArray[currentIndex].click();
    } else if (event.key === 'Backspace' || event.key === 'Escape' || event.keyCode === 10009) { 
        // 'Escape' for keyboard, '10009' for Samsung TV remote 'Back' key
        event.preventDefault();
        console.log('Escape or Back button pressed!');

        if (window.history.length > 1) {
            window.history.back();
        } else {
            console.log('No history to navigate back to');
            window.location.href = 'index.html'; // Fallback to home screen
        }
    }
});






