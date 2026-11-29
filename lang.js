/* =========================================================
   Project: The Rainbow Thief & Key to Cloud-Mountain
   File: lang.js (Bilingual Engine: English + Hindi)
   Copyright © 2026 Pralay Chakraborty. All Rights Reserved.
   ========================================================= */

const translations = {
    en: {
        title: "The Rainbow Thief & Key to Cloud-Mountain",
        welcomeHeading: "Welcome to the Cloud-Mountain Adventure!",
        storyIntro: "The cunning Rainbow Thief has stolen the seven colors of the sky and locked them behind the gates of Cloud-Mountain. Collect all colors, find the golden key, and restore the rainbow!",
        startBtn: "Start Adventure",
        stage1Title: "Stage 1: Catch the Missing Colors",
        stage1Instruction: "Click on the floating color orbs to rescue the 7 colors of the rainbow!",
        stage2Title: "Stage 2: The Key to Cloud-Mountain",
        stage2Instruction: "All 7 colors are back! Now solve the riddle to unlock the Cloud-Mountain gate.",
        victoryHeading: "Congratulations! The Rainbow Shines Again!",
        victoryText: "You defeated the Rainbow Thief and unlocked the Cloud-Mountain. The sky is colorful once more!",
        playAgainBtn: "Play Again",
        scoreLabel: "Colors Rescued:",
        copyright: "Copyright © 2026 Pralay Chakraborty. All Rights Reserved."
    },
    hi: {
        title: "इंद्रधनुष चोर और मेघ-पर्वत की चाबी",
        welcomeHeading: "मेघ-पर्वत (Cloud-Mountain) के रोमांच में आपका स्वागत है!",
        storyIntro: "चालाक इंद्रधनुष चोर ने आसमान के सातों रंग चुरा लिए हैं और उन्हें मेघ-पर्वत के द्वार के पीछे बंद कर दिया है। सभी रंगों को इकट्ठा करें, सुनहरी चाबी खोजें और इंद्रधनुष को वापस लाएं!",
        startBtn: "अभियान शुरू करें",
        stage1Title: "चरण 1: खोए हुए रंगों को पकड़ें",
        stage1Instruction: "इंद्रधनुष के 7 रंगों को बचाने के लिए तैरते हुए रंगीन गोलों पर क्लिक करें!",
        stage2Title: "चरण 2: मेघ-पर्वत की चाबी",
        stage2Instruction: "सातों रंग वापस आ गए हैं! अब मेघ-पर्वत का द्वार खोलने के लिए पहेली सुलझाएं।",
        victoryHeading: "बधाई हो! इंद्रधनुष फिर से चमक उठा है!",
        victoryText: "आपने इंद्रधनुष चोर को हरा दिया और मेघ-पर्वत का द्वार खोल दिया। आसमान फिर से रंगीन हो गया है!",
        playAgainBtn: "फिर से खेलें",
        scoreLabel: "बचाए गए रंग:",
        copyright: "कॉपीराइट © 2026 प्रलय चक्रवर्ती (Pralay Chakraborty)। सर्वाधिकार सुरक्षित।"
    }
};

// বর্তমান ভাষা সেট করার ফাংশন
let currentLang = 'en';

function setLanguage(lang) {
    currentLang = lang;

    // বাটনের Active রঙ পরিবর্তন
    document.getElementById('btn-en').classList.toggle('active', lang === 'en');
    document.getElementById('btn-hi').classList.toggle('active', lang === 'hi');

    // পেজের লেখা পরিবর্তন
    const t = translations[lang];
    if (document.getElementById('game-title')) document.getElementById('game-title').innerText = t.title;
    if (document.getElementById('welcome-heading')) document.getElementById('welcome-heading').innerText = t.welcomeHeading;
    if (document.getElementById('story-intro')) document.getElementById('story-intro').innerText = t.storyIntro;
    if (document.getElementById('start-btn')) document.getElementById('start-btn').innerText = t.startBtn;
    if (document.getElementById('copyright-text')) document.getElementById('copyright-text').innerText = t.copyright;

    // যদি গেম চলাকালীন ভাষা বদলানো হয়, তবে চলমান স্ক্রিনের লেখাও আপডেট হবে
    if (typeof updateDynamicGameText === "function") {
        updateDynamicGameText();
    }
}
