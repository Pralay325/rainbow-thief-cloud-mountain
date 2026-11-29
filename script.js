/* =========================================================
   Project: The Rainbow Thief & Key to Cloud-Mountain
   File: script.js (Game Engine, Stages & Web Audio Sound FX)
   Copyright © 2026 Pralay Chakraborty. All Rights Reserved.
   ========================================================= */

// --- ১. Web Audio API সাউন্ড মিক্সিং ও সিন্থেসাইজার ---
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

// সুরেলা সাউন্ড ইফেক্ট তৈরির ফাংশন
function playTone(freq, type = 'sine', duration = 0.25, delay = 0) {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
    
    gain.gain.setValueAtTime(0.25, audioCtx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start(audioCtx.currentTime + delay);
    osc.stop(audioCtx.currentTime + delay + duration);
}

// ৭টি রঙের জন্য ৭টি সুরেলা মিউজিক্যাল নোট (সা-রে-গা-মা-পা-ধা-নি)
const rainbowFrequencies = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88];

function playCollectSound(index) {
    const freq = rainbowFrequencies[index % rainbowFrequencies.length];
    playTone(freq, 'triangle', 0.35);
}

function playErrorSound() {
    playTone(150, 'sawtooth', 0.3);
}

function playKeyUnlockSound() {
    playTone(523.25, 'sine', 0.2, 0);
    playTone(659.25, 'sine', 0.2, 0.15);
    playTone(783.99, 'sine', 0.3, 0.30);
    playTone(1046.50, 'triangle', 0.5, 0.45);
}

// --- ২. গেমের ডেটা ও স্টেট ---
const rainbowColors = [
    { nameEn: "Violet", nameHi: "बैंगनी", hex: "#8b5cf6" },
    { nameEn: "Indigo", nameHi: "जामुनी", hex: "#4f46e5" },
    { nameEn: "Blue",   nameHi: "नीला",   hex: "#0ea5e9" },
    { nameEn: "Green",  nameHi: "हरा",    hex: "#10b981" },
    { nameEn: "Yellow", nameHi: "पीला",   hex: "#eab308" },
    { nameEn: "Orange", nameHi: "नारंगी", hex: "#f97316" },
    { nameEn: "Red",    nameHi: "लाल",    hex: "#ef4444" }
];

let gameState = "start"; // start, stage1, stage2, victory
let collectedCount = 0;
let colorOrbs = [];
let animationFrameId = null;

const gameStageEl = document.getElementById("game-stage");
const startBtn = document.getElementById("start-btn");

if (startBtn) {
    startBtn.addEventListener("click", () => {
        playTone(440, 'sine', 0.2);
        startStage1();
    });
}

// --- ৩. Stage 1: ৭টি চুরি যাওয়া রঙ উদ্ধার ---
function startStage1() {
    gameState = "stage1";
    collectedCount = 0;
    
    const t = translations[currentLang];
    gameStageEl.innerHTML = `
        <div class="screen active" style="width: 100%;">
            <h2 id="s1-title">${t.stage1Title}</h2>
            <p id="s1-inst" style="margin-bottom: 12px;">${t.stage1Instruction}</p>
            <div style="font-size: 1.15rem; font-weight: bold; color: #ffd166; margin-bottom: 12px;">
                <span id="s1-score-label">${t.scoreLabel}</span> <span id="score-val">0</span> / 7
            </div>
            <canvas id="game-canvas" width="760" height="320" style="background: #090d16; border-radius: 12px; border: 2px solid #38bdf8; max-width: 100%; cursor: pointer;"></canvas>
        </div>
    `;

    const canvas = document.getElementById("game-canvas");
    const ctx = canvas.getContext("2d");

    // ৭টি ভাসমান রঙের বল তৈরি
    colorOrbs = rainbowColors.map((col, idx) => ({
        ...col,
        index: idx,
        x: 80 + Math.random() * (canvas.width - 160),
        y: 60 + Math.random() * (canvas.height - 120),
        vx: (Math.random() - 0.5) * 3.2,
        vy: (Math.random() - 0.5) * 3.2,
        radius: 26,
        collected: false
    }));

    // মাউস ক্লিক বা টাচ ইভেন্ট
    canvas.addEventListener("click", (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const clickX = (e.clientX - rect.left) * scaleX;
        const clickY = (e.clientY - rect.top) * scaleY;

        colorOrbs.forEach((orb) => {
            if (!orb.collected) {
                const dist = Math.hypot(clickX - orb.x, clickY - orb.y);
                if (dist <= orb.radius + 8) {
                    orb.collected = true;
                    collectedCount++;
                    playCollectSound(orb.index);
                    document.getElementById("score-val").innerText = collectedCount;

                    if (collectedCount === 7) {
                        cancelAnimationFrame(animationFrameId);
                        setTimeout(startStage2, 700);
                    }
                }
            }
        });
    });

    function animateStage1() {
        if (gameState !== "stage1") return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // আকাশের তারা ও হালকা মেঘের আবহ
        ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
        ctx.font = "16px sans-serif";
        ctx.fillText("☁️", 80, 50);
        ctx.fillText("☁️", 620, 70);
        ctx.fillText("⛰️ Cloud-Mountain", 310, 300);

        colorOrbs.forEach((orb) => {
            if (!orb.collected) {
                orb.x += orb.vx;
                orb.y += orb.vy;

                if (orb.x - orb.radius < 0 || orb.x + orb.radius > canvas.width) orb.vx *= -1;
                if (orb.y - orb.radius < 0 || orb.y + orb.radius > canvas.height) orb.vy *= -1;

                // রঙের বল আঁকা (Glow ইফেক্টসহ)
                ctx.beginPath();
                ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
                ctx.fillStyle = orb.hex;
                ctx.shadowColor = orb.hex;
                ctx.shadowBlur = 15;
                ctx.fill();
                ctx.shadowBlur = 0;

                // বলের ভেতরে রঙের নাম লেখা
                ctx.fillStyle = "#ffffff";
                ctx.font = "bold 12px sans-serif";
                ctx.textAlign = "center";
                const label = currentLang === 'hi' ? orb.nameHi : orb.nameEn;
                ctx.fillText(label, orb.x, orb.y + 4);
            }
        });

        animationFrameId = requestAnimationFrame(animateStage1);
    }

    animateStage1();
}

// --- ৪. Stage 2: মেঘ-পর্বতের চাবি খোঁজার ধাঁধা ---
function startStage2() {
    gameState = "stage2";
    const t = translations[currentLang];

    const riddleEn = "Riddle of the Gate: 'I appear only when sunlight meets raindrops, arching across the sky without pillars. What am I?'";
    const riddleHi = "द्वार की पहेली: 'मैं तभी प्रकट होता हूँ जब धूप बारिश की बूंदों से मिलती है, बिना किसी खंभे के आसमान में मेहराब बनाता हूँ। बताओ मैं कौन हूँ?'";

    const options = [
        { en: "1. A Thundercloud (गरजता बादल)", hi: "1. गरजता बादल (Thundercloud)", correct: false },
        { en: "2. The Rainbow (इंद्रधनुष)", hi: "2. इंद्रधनुष (Rainbow)", correct: true },
        { en: "3. A Shooting Star (टूटता तारा)", hi: "3. टूटता तारा (Shooting Star)", correct: false }
    ];

    gameStageEl.innerHTML = `
        <div class="screen active">
            <h2 id="s2-title">${t.stage2Title}</h2>
            <p id="s2-inst">${t.stage2Instruction}</p>
            <div style="background: rgba(255,255,255,0.08); padding: 20px; border-radius: 12px; border: 1px solid #ffd166; max-width: 620px; margin: 0 auto 20px auto;">
                <p id="riddle-text" style="color: #ffd166; font-weight: 600; margin-bottom: 18px;">
                    ${currentLang === 'hi' ? riddleHi : riddleEn}
                </p>
                <div id="riddle-options" style="display: flex; flex-direction: column; gap: 10px;">
                    ${options.map((opt, i) => `
                        <button class="lang-btn riddle-opt-btn" data-index="${i}" data-correct="${opt.correct}" style="padding: 10px 16px; border-radius: 10px; font-size: 1rem;">
                            ${currentLang === 'hi' ? opt.hi : opt.en}
                        </button>
                    `).join('')}
                </div>
                <p id="riddle-feedback" style="margin-top: 12px; margin-bottom: 0; font-size: 0.95rem; color: #f87171;"></p>
            </div>
        </div>
    `;

    document.querySelectorAll(".riddle-opt-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const isCorrect = btn.getAttribute("data-correct") === "true";
            if (isCorrect) {
                playKeyUnlockSound();
                showVictoryScreen();
            } else {
                playErrorSound();
                const fb = document.getElementById("riddle-feedback");
                fb.innerText = currentLang === 'hi' 
                    ? "गलत उत्तर! फिर से प्रयास करें और सही चाबी चुनें।" 
                    : "Wrong key! Try again to unlock the Cloud-Mountain gate.";
            }
        });
    });
}

// --- ৫. বিজয় স্ক্রিন (Victory Screen) ---
function showVictoryScreen() {
    gameState = "victory";
    const t = translations[currentLang];

    gameStageEl.innerHTML = `
        <div class="screen active">
            <div style="font-size: 3.5rem; margin-bottom: 10px;">🌈🔑⛰️</div>
            <h2 id="vic-title" style="color: #06d6a0;">${t.victoryHeading}</h2>
            <p id="vic-text">${t.victoryText}</p>
            <div style="height: 14px; width: 100%; max-width: 500px; margin: 0 auto 25px auto; border-radius: 10px; background: linear-gradient(to right, #8b5cf6, #4f46e5, #0ea5e9, #10b981, #eab308, #f97316, #ef4444);"></div>
            <button id="restart-btn" class="primary-btn">${t.playAgainBtn}</button>
        </div>
    `;

    document.getElementById("restart-btn").addEventListener("click", () => {
        playTone(523.25, 'sine', 0.2);
        startStage1();
    });
}

// --- ৬. চলমান গেমে ভাষা পরিবর্তনের আপডেট ফাংশন ---
function updateDynamicGameText() {
    const t = translations[currentLang];
    if (gameState === "stage1") {
        if (document.getElementById("s1-title")) document.getElementById("s1-title").innerText = t.stage1Title;
        if (document.getElementById("s1-inst")) document.getElementById("s1-inst").innerText = t.stage1Instruction;
        if (document.getElementById("s1-score-label")) document.getElementById("s1-score-label").innerText = t.scoreLabel;
    } else if (gameState === "stage2") {
        startStage2();
    } else if (gameState === "victory") {
        showVictoryScreen();
    }
}
