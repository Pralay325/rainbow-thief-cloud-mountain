/* =========================================================
   Project: The Rainbow Thief & Key to Cloud-Mountain (Full Edition)
   File: lang.js (Bilingual Story, Characters & UI: English + Hindi)
   Copyright © 2026 Pralay Chakraborty. All Rights Reserved.
   ========================================================= */

const translations = {
    en: {
        title: "The Rainbow Thief & Key to Cloud-Mountain",
        welcomeHeading: "Aryan vs. Kalia: The Cloud-Mountain Quest",
        storyIntro: "The wicked shadow-thief Kalia has stolen the 7 colors of the sky and hidden them atop Cloud-Mountain! Guide brave Aryan to collect all 7 colors, dodge Kalia, and unlock the Golden Key.",
        startBtn: "Start Adventure",
        musicOn: "🔊 Music: ON",
        musicOff: "🔇 Music: OFF",
        scoreText: "Score:",
        colorsText: "Colors:",
        stage1Guide: "Move Aryan (Click/Touch or Arrow Keys) to collect 7 colors & avoid Kalia!",
        stage2Title: "Cloud-Mountain Gate & The Golden Key",
        stage2Instruction: "Kalia is defeated! Answer the Mountain Guardian's riddle to claim the Golden Key:",
        victoryHeading: "Victory! Aryan Restored the Rainbow!",
        victoryText: "With the Golden Key, Cloud-Mountain shines again and Kalia has vanished into the mist. Final Score:",
        playAgainBtn: "Play Again",
        copyright: "Copyright © 2026 Pralay Chakraborty. All Rights Reserved."
    },
    hi: {
        title: "इंद्रधनुष चोर और मेघ-पर्वत की चाबी",
        welcomeHeading: "आर्यन बनाम कालिया: मेघ-पर्वत की खोज",
        storyIntro: "दुष्ट छाया-चोर कालिया ने आसमान के सातों रंग चुरा लिए हैं और उन्हें मेघ-पर्वत की चोटी पर छिपा दिया है! बहादुर आर्यन को रास्ता दिखाएं, कालिया से बचते हुए सभी 7 रंग इकट्ठा करें और सुनहरी चाबी हासिल करें।",
        startBtn: "अभियान शुरू करें",
        musicOn: "🔊 संगीत: चालू",
        musicOff: "🔇 संगीत: बंद",
        scoreText: "स्कोर:",
        colorsText: "रंग:",
        stage1Guide: "आर्यन को चलाएं (क्लिक/टच या एरो कीज़ से), 7 रंग पकड़ें और कालिया से बचें!",
        stage2Title: "मेघ-पर्वत का द्वार और सुनहरी चाबी",
        stage2Instruction: "कालिया हार गया है! सुनहरी चाबी पाने के लिए पर्वत रक्षक की पहेली सुलझाएं:",
        victoryHeading: "विजय! आर्यन ने इंद्रधनुष को फिर से जीवित कर दिया!",
        victoryText: "सुनहरी चाबी से मेघ-पर्वत फिर से चमक उठा है और कालिया धुंध में गायब हो गया। कुल स्कोर:",
        playAgainBtn: "फिर से खेलें",
        copyright: "कॉपीराइट © 2026 प्रलय चक्रवर्ती (Pralay Chakraborty)। सर्वाधिकार सुरक्षित।"
    }
};

let currentLang = 'en';

function setLanguage(lang) {
    currentLang = lang;
    document.getElementById('btn-en').classList.toggle('active', lang === 'en');
    document.getElementById('btn-hi').classList.toggle('active', lang === 'hi');

    const t = translations[lang];
    if (document.getElementById('game-title')) document.getElementById('game-title').innerText = t.title;
    if (document.getElementById('welcome-heading')) document.getElementById('welcome-heading').innerText = t.welcomeHeading;
    if (document.getElementById('story-intro')) document.getElementById('story-intro').innerText = t.storyIntro;
    if (document.getElementById('start-btn')) document.getElementById('start-btn').innerText = t.startBtn;
    if (document.getElementById('copyright-text')) document.getElementById('copyright-text').innerText = t.copyright;

    if (typeof updateDynamicGameText === "function") {
        updateDynamicGameText();
    }
}
