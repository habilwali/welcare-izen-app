/**
 * Global Language Handler for Mediclinic IPTV
 */

const translations = {
    'en': {
        'guestWelcome': 'Welcome',
        'room': 'Room',
        'langBtn': 'العربية',
        'dir': 'ltr',
        'menu': {
            'Home': 'Home',
            'TV': 'TV',
            'Information': 'Information',
            'IRD': 'IRD',
            'Map': 'Map',
            'World Clock': 'World Clock'
        }
    },
    'ar': {
        'guestWelcome': 'أهلاً بك',
        'room': 'غرفة',
        'langBtn': 'English',
        'dir': 'rtl',
        'menu': {
            'Home': 'الرئيسية',
            'TV': 'التلفاز',
            'Information': 'معلومات',
            'IRD': 'دليل الغرفة',
            'Map': 'الخريطة',
            'World Clock': 'ساعة العالم'
        }
    }
};

function toggleLanguage() {
    let currentLang = localStorage.getItem('selectedLang') || 'en';
    let newLang = currentLang === 'en' ? 'ar' : 'en';
    localStorage.setItem('selectedLang', newLang);
    applyLanguage(newLang);
}

function applyLanguage(lang) {
    const t = translations[lang];
    document.documentElement.lang = lang;
    document.body.dir = t.dir;

    // 1. Update Language Toggle Button
    const langBtn = document.getElementById('langSwitch');
    if (langBtn) langBtn.textContent = t.langBtn;

    // 2. Update Guest Info
    const guestEl = document.getElementById('guestInfo');
    if (guestEl) {
        const currentText = guestEl.textContent;
        const roomMatch = currentText.match(/\d+/);
        const roomNum = roomMatch ? roomMatch[0] : "----";
        
        // This splits the "Welcome [Name] | Room" string
        const parts = currentText.split('|');
        let name = "Guest";
        if (parts[0]) {
            name = parts[0].replace(/Welcome|أهلاً بك/g, "").trim();
        }
        guestEl.textContent = `${t.guestWelcome} ${name} | ${t.room} ${roomNum}`;
    }

    // 3. Update Menu Items (ONLY for home.html)
    const menuItems = document.querySelectorAll('.menu-item');
    if (menuItems.length > 0) {
        menuItems.forEach(item => {
            // Find the image and the current text inside the menu item
            const img = item.querySelector('img');
            const currentName = item.innerText.trim();
            
            // Check which English key matches the current text to find the translation
            for (let key in translations['en'].menu) {
                if (currentName === translations['en'].menu[key] || currentName === translations['ar'].menu[key]) {
                    // Rebuild the inner HTML to keep the image and add translated text
                    item.innerHTML = '';
                    if (img) item.appendChild(img);
                    item.appendChild(document.createTextNode(t.menu[key]));
                    break;
                }
            }
        });
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    const savedLang = localStorage.getItem('selectedLang') || 'en';
    applyLanguage(savedLang);
});