/* =========================================================
   Project: The Rainbow Thief & Key to Cloud-Mountain (Full Edition)
   File: script.js (Visual Characters, Score & Continuous Sound Mixing)
   Copyright © 2026 Pralay Chakraborty. All Rights Reserved.
   ========================================================= */

// --- ১. কন্টিনিউয়াস ব্যাকগ্রাউন্ড মিউজিক ও সাউন্ড মিক্সিং ইঞ্জিন ---
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
let isMusicPlaying = false;
let bgmInterval = null;
let bgmStep = 0;

// শান্ত ও জাদুকরী ব্যাকগ্রাউন্ড মেলোডি নোটস
const melodyNotes = [261.63, 329.63, 392.00, 493.88, 523.25, 493.88, 392.00, 329.63];

function initAudio() {
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

// ব্যাকগ্রাউন্ড মিউজিক লুপ চালু করা
function startContinuousBGM() {
    initAudio();
    if (isMusicPlaying) return;
    isMusicPlaying = true;

    bgmInterval = setInterval(() => {
        if (!isMusicPlaying) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = 'sine';
        const freq = melodyNotes[bgmStep % melodyNotes.length];
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        
        // ব্যাকগ্রাউন্ড মিউজিকের ভলিউম হালকা রাখা যাতে সাউন্ড ইফেক্ট পরিষ্কার শোনা যায়
        gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.45);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.45);
        bgmStep++;
    }, 480);
}

function toggleMusic() {
    const musicBtn = document.getElementById("music-toggle-btn");
    const t = translations[currentLang];
    if (isMusicPlaying) {
        isMusicPlaying = false;
        clearInterval(bgmInterval);
        if (musicBtn) musicBtn.innerText = t.musicOff;
    } else {
        startContinuousBGM();
        if (musicBtn) musicBtn.innerText = t.musicOn;
    }
}

// সাউন্ড ইফেক্ট মিক্সার (রঙ সংগ্রহ, কালিয়ার আঘাত, চাবি আনলক)
function playSFX(freq, type = 'triangle', duration = 0.3, delay = 0) {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
    
    gain.gain.setValueAtTime(0.28, audioCtx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start(audioCtx.currentTime + delay);
    osc.stop(audioCtx.currentTime + delay + duration);
}

const rainbowFrequencies = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88];

function playCollectSound(index) {
    playSFX(rainbowFrequencies[index % 7], 'triangle', 0.35);
}

function playKaliaHitSound() {
    playSFX(130, 'sawtooth', 0.35);
}

function playVictoryFanfare() {
    playSFX(523.25, 'triangle', 0.2, 0);
    playSFX(659.25, 'triangle', 0.2, 0.15);
    playSFX(783.99, 'triangle', 0.25, 0.30);
    playSFX(1046.50, 'sine', 0.6, 0.45);
}

// --- ২. চরিত্র ও গেমের স্টেট ---
const rainbowColors = [
    { nameEn: "Violet", nameHi: "बैंगनी", hex: "#8b5cf6" },
    { nameEn: "Indigo", nameHi: "जामुनी", hex: "#4f46e5" },
    { nameEn: "Blue",   nameHi: "नीला",   hex: "#0ea5e9" },
    { nameEn: "Green",  nameHi: "हरा",    hex: "#10b981" },
    { nameEn: "Yellow", nameHi: "पीला",   hex: "#eab308" },
    { nameEn: "Orange", nameHi: "नारंगी", hex: "#f97316" },
    { nameEn: "Red",    nameHi: "लाल",    hex: "#ef4444" }
];

let gameState = "start";
let score = 0;
let collectedCount = 0;
let colorOrbs = [];
let animationFrameId = null;

// দৃশ্যমান চরিত্র: আর্য (Hero) এবং কালিয়া (Villain)
let aryan = { x: 100, y: 200, targetX: 100, targetY: 200, radius: 22 };
let kalia = { x: 600, y: 150, vx: 2.3, vy: 1.9, radius: 28, hitCooldown: 0 };

const gameStageEl = document.getElementById("game-stage");
const startBtn = document.getElementById("start-btn");

if (startBtn) {
    startBtn.addEventListener("click", () => {
        startContinuousBGM();
        playSFX(440, 'sine', 0.2);
        score = 0;
        startStage1();
    });
}

// --- ৩. দৃশ্যমান মেঘের পাহাড়, আর্য এবং কালিয়া আঁকার ফাংশন ---
function drawSceneryAndCharacters(ctx, canvas) {
    // মেঘের পাহাড় (Cloud-Mountain) ব্যাকগ্রাউন্ডে আঁকা
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.moveTo(220, canvas.height);
    ctx.lineTo(380, 110);
    ctx.lineTo(540, canvas.height);
    ctx.closePath();
    ctx.fill();

    // পাহাড়ের চূড়ায় বরফ ও মেঘ
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(380, 110);
    ctx.lineTo(340, 175);
    ctx.lineTo(380, 160);
    ctx.lineTo(420, 175);
    ctx.closePath();
    ctx.fill();

    // মেঘের ভেলা
    ctx.font = "28px sans-serif";
    ctx.fillText("☁️", 70, 60);
    ctx.fillText("☁️", 345, 95);
    ctx.fillText("☁️", 630, 65);

    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(currentLang === 'hi' ? "⛰️ मेघ-पर्वत (Cloud-Mountain)" : "⛰️ Cloud-Mountain", 380, 200);

    // হিরো আর্য (Aryan) আঁকা
    ctx.beginPath();
    ctx.arc(aryan.x, aryan.y, aryan.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#38bdf8";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.font = "24px sans-serif";
    ctx.fillText("🧒", aryan.x, aryan.y + 8);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText(currentLang === 'hi' ? "आर्यन" : "Aryan", aryan.x, aryan.y - 26);

    // খলনায়ক কালিয়া (Kalia - The Rainbow Thief) আঁকা
    ctx.beginPath();
    ctx.arc(kalia.x, kalia.y, kalia.radius, 0, Math.PI * 2);
    ctx.fillStyle = kalia.hitCooldown > 0 ? "#ef4444" : "#311042";
    ctx.shadowColor = "#a855f7";
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.font = "28px sans-serif";
    ctx.fillText("🦹", kalia.x, kalia.y + 9);
    ctx.fillStyle = "#f472b6";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText(currentLang === 'hi' ? "कालिया" : "Kalia", kalia.x, kalia.y - 32);
}

// --- ৪. Stage 1: আর্য বনাম কালিয়া (৭টি রঙ সংগ্রহ ও স্কোর) ---
function startStage1() {
    gameState = "stage1";
    collectedCount = 0;
    aryan = { x: 90, y: 260, targetX: 90, targetY: 260, radius: 22 };
    kalia = { x: 640, y: 120, vx: 2.2, vy: 1.8, radius: 28, hitCooldown: 0 };

    const t = translations[currentLang];
    gameStageEl.innerHTML = `
        <div class="screen active" style="width: 100%;">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 10px; background: rgba(255,255,255,0.06); padding: 10px 16px; border-radius: 10px;">
                <div style="font-weight: bold; color: #ffd166; font-size: 1.05rem;">
                    🏆 <span id="hud-score-lbl">${t.scoreText}</span> <span id="hud-score-val">${score}</span>
                </div>
                <div style="font-weight: bold; color: #06d6a0; font-size: 1.05rem;">
                    🌈 <span id="hud-col-lbl">${t.colorsText}</span> <span id="hud-col-val">0</span> / 7
                </div>
                <button id="music-toggle-btn" class="lang-btn" onclick="toggleMusic()" style="font-size: 0.85rem;">
                    ${isMusicPlaying ? t.musicOn : t.musicOff}
                </button>
            </div>
            <p id="s1-guide" style="font-size: 0.95rem; margin-bottom: 10px; color: #e2e8f0;">${t.stage1Guide}</p>
            <canvas id="game-canvas" width="760" height="340" style="background: linear-gradient(to bottom, #090d16, #131c31); border-radius: 12px; border: 2px solid #38bdf8; max-width: 100%; cursor: pointer;"></canvas>
        </div>
    `;

    const canvas = document.getElementById("game-canvas");
    const ctx = canvas.getContext("2d");

    // ৭টি ভাসমান রঙ তৈরি
    colorOrbs = rainbowColors.map((col, idx) => ({
        ...col,
        index: idx,
        x: 150 + Math.random() * (canvas.width - 250),
        y: 50 + Math.random() * (canvas.height - 100),
        vx: (Math.random() - 0.5) * 2.0,
        vy: (Math.random() - 0.5) * 2.0,
        radius: 20,
        collected: false
    }));

    // মাউস ক্লিক বা টাচ দিয়ে আর্যকে চালানো
    canvas.addEventListener("click", (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        aryan.targetX = (e.clientX - rect.left) * scaleX;
        aryan.targetY = (e.clientY - rect.top) * scaleY;
    });

    // কীবোর্ড অ্যারো কী (Arrow Keys) দিয়ে আর্যকে চালানো
    window.onkeydown = (e) => {
        if (gameState !== "stage1") return;
        const step = 28;
        if (e.key === "ArrowUp") aryan.targetY = Math.max(25, aryan.targetY - step);
        if (e.key === "ArrowDown") aryan.targetY = Math.min(canvas.height - 25, aryan.targetY + step);
        if (e.key === "ArrowLeft") aryan.targetX = Math.max(25, aryan.targetX - step);
        if (e.key === "ArrowRight") aryan.targetX = Math.min(canvas.width - 25, aryan.targetX + step);
    };

    function animateStage1() {
        if (gameState !== "stage1") return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // আর্যের মসৃণ চলাচল
        aryan.x += (aryan.targetX - aryan.x) * 0.12;
        aryan.y += (aryan.targetY - aryan.y) * 0.12;

        // কালিয়ার চলাচল (আর্যকে হালকা তাড়া করবে)
        kalia.x += kalia.vx;
        kalia.y += kalia.vy;
        if (kalia.x - kalia.radius < 0 || kalia.x + kalia.radius > canvas.width) kalia.vx *= -1;
        if (kalia.y - kalia.radius < 0 || kalia.y + kalia.radius > canvas.height) kalia.vy *= -1;
        if (kalia.hitCooldown > 0) kalia.hitCooldown--;

        // ব্যাকগ্রাউন্ড পাহাড় ও চরিত্র আঁকা
        drawSceneryAndCharacters(ctx, canvas);

        // কালিয়ার সাথে আর্যের ধাক্কা লাগলে স্কোর কমবে
        const distToKalia = Math.hypot(aryan.x - kalia.x, aryan.y - kalia.y);
        if (distToKalia < aryan.radius + kalia.radius - 5 && kalia.hitCooldown === 0) {
            score = Math.max(0, score - 50);
            kalia.hitCooldown = 60;
            playKaliaHitSound();
            document.getElementById("hud-score-val").innerText = score;
        }

        // ৭টি রঙ আঁকা ও আর্য দ্বারা সংগ্রহ করা
        colorOrbs.forEach((orb) => {
            if (!orb.collected) {
                orb.x += orb.vx;
                orb.y += orb.vy;
                if (orb.x - orb.radius < 0 || orb.x + orb.radius > canvas.width) orb.vx *= -1;
                if (orb.y - orb.radius < 0 || orb.y + orb.radius > canvas.height) orb.vy *= -1;

                ctx.beginPath();
                ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
                ctx.fillStyle = orb.hex;
                ctx.shadowColor = orb.hex;
                ctx.shadowBlur = 14;
                ctx.fill();
                ctx.shadowBlur = 0;

                ctx.fillStyle = "#ffffff";
                ctx.font = "bold 11px sans-serif";
                ctx.textAlign = "center";
                ctx.fillText(currentLang === 'hi' ? orb.nameHi : orb.nameEn, orb.x, orb.y + 4);

                // আর্য রঙের কাছে গেলে রঙ সংগ্রহ হবে
                const distToOrb = Math.hypot(aryan.x - orb.x, aryan.y - orb.y);
                if (distToOrb < aryan.radius + orb.radius) {
                    orb.collected = true;
                    collectedCount++;
                    score += 100;
                    playCollectSound(orb.index);
                    document.getElementById("hud-score-val").innerText = score;
                    document.getElementById("hud-col-val").innerText = collectedCount;

                    if (collectedCount === 7) {
                        cancelAnimationFrame(animationFrameId);
                        setTimeout(startStage2, 750);
                    }
                }
            }
        });

        animationFrameId = requestAnimationFrame(animateStage1);
    }

    animateStage1();
}

// --- ৫. Stage 2: মেঘ-পর্বতের চাবি (The Golden Key) ---
function startStage2() {
    gameState = "stage2";
    const t = translations[currentLang];

    const riddleEn = "Guardian's Riddle: 'I have no doors, yet I hold the 7 colors of the sky. Only the Golden Key of sunlight and rain opens me. What am I?'";
    const riddleHi = "पर्वत रक्षक की पहेली: 'मेरे कोई दरवाजे नहीं हैं, फिर भी मुझमें आसमान के 7 रंग समाए हैं। धूप और बारिश की सुनहरी चाबी ही मुझे खोलती है। मैं कौन हूँ?'";

    const options = [
        { en: "1. Kalia's Dark Cave (कालिया की अंधेरी गुफा)", hi: "1. कालिया की अंधेरी गुफा (Kalia's Cave)", correct: false },
        { en: "2. The Rainbow Arch (इंद्रधनुष का मेहराब)", hi: "2. इंद्रधनुष का मेहराब (The Rainbow)", correct: true },
        { en: "3. Midnight Storm (आधी रात का तूफान)", hi: "3. आधी रात का तूफान (Midnight Storm)", correct: false }
    ];

    gameStageEl.innerHTML = `
        <div class="screen active">
            <div style="font-size: 3rem; margin-bottom: 8px;">🧒 ⛰️ 🔑</div>
            <h2 id="s2-title">${t.stage2Title}</h2>
            <p id="s2-inst" style="margin-bottom: 15px;">${t.stage2Instruction}</p>
            <div style="background: rgba(255,255,255,0.08); padding: 20px; border-radius: 12px; border: 1px solid #ffd166; max-width: 620px; margin: 0 auto;">
                <p style="color: #ffd166; font-weight: 600; margin-bottom: 16px;">
                    ${currentLang === 'hi' ? riddleHi : riddleEn}
                </p>
                <div style="display: flex; flex-direction: column; gap: 10px;">
                    ${options.map(opt => `
                        <button class="lang-btn riddle-opt-btn" data-correct="${opt.correct}" style="padding: 10px 16px; border-radius: 10px; font-size: 1rem;">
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
            if (btn.getAttribute("data-correct") === "true") {
                score += 300; // চাবি পাওয়ার বোনাস স্কোর
                playVictoryFanfare();
                showVictoryScreen();
            } else {
                score = Math.max(0, score - 25);
                playKaliaHitSound();
                document.getElementById("riddle-feedback").innerText = currentLang === 'hi'
                    ? "गलत उत्तर! (-25 अंक) फिर से प्रयास करें।"
                    : "Wrong answer! (-25 points) Try again to claim the Golden Key.";
            }
        });
    });
}

// --- ৬. চূড়ান্ত বিজয় স্ক্রিন ---
function showVictoryScreen() {
    gameState = "victory";
    const t = translations[currentLang];

    gameStageEl.innerHTML = `
        <div class="screen active">
            <div style="font-size: 3.5rem; margin-bottom: 10px;">🧒🌈🔑⛰️</div>
            <h2 style="color: #06d6a0;">${t.victoryHeading}</h2>
            <p style="font-size: 1.15rem; margin-bottom: 18px;">${t.victoryText} <strong style="color: #ffd166; font-size: 1.4rem;">${score}</strong></p>
            <div style="height: 14px; width: 100%; max-width: 500px; margin: 0 auto 25px auto; border-radius: 10px; background: linear-gradient(to right, #8b5cf6, #4f46e5, #0ea5e9, #10b981, #eab308, #f97316, #ef4444);"></div>
            <button id="restart-btn" class="primary-btn">${t.playAgainBtn}</button>
        </div>
    `;

    document.getElementById("restart-btn").addEventListener("click", () => {
        score = 0;
        playSFX(523.25, 'sine', 0.2);
        startStage1();
    });
}

// --- ৭. চলমান গেমে ভাষা পরিবর্তনের আপডেট ---
function updateDynamicGameText() {
    const t = translations[currentLang];
    if (gameState === "stage1") {
        if (document.getElementById("hud-score-lbl")) document.getElementById("hud-score-lbl").innerText = t.scoreText;
        if (document.getElementById("hud-col-lbl")) document.getElementById("hud-col-lbl").innerText = t.colorsText;
        if (document.getElementById("s1-guide")) document.getElementById("s1-guide").innerText = t.stage1Guide;
        const mBtn = document.getElementById("music-toggle-btn");
        if (mBtn) mBtn.innerText = isMusicPlaying ? t.musicOn : t.musicOff;
    } else if (gameState === "stage2") {
        startStage2();
    } else if (gameState === "victory") {
        showVictoryScreen();
    }
}
