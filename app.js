"use strict";
const { useState, useEffect, useRef, useCallback } = React;
const LOGO_DATA_URI = "assets/logo.webp";
/* ------------------------------------------------------------------ */
/*  بيانات الأسئلة الافتراضية                                          */
/* ------------------------------------------------------------------ */
const DEFAULT_QUESTIONS = [
    { id: 1, round: 1, category: "عقيدة", type: "سرعة", difficulty: "سهل", timerSeconds: 15, question: "من ربك؟", answer: "الله سبحانه وتعالى", hint: "" },
    { id: 2, round: 1, category: "عقيدة", type: "مشترك", difficulty: "سهل", timerSeconds: 25, question: "ما دينك؟", answer: "الإسلام", hint: "" },
    { id: 3, round: 1, category: "سيرة", type: "سرعة", difficulty: "متوسط", timerSeconds: 15, question: "ما اسم أم النبي ﷺ؟", answer: "آمنة بنت وهب", hint: "" },
    { id: 4, round: 1, category: "سيرة", type: "مشترك", difficulty: "سهل", timerSeconds: 25, question: "في أي بلد وُلد النبي ﷺ؟", answer: "مكة المكرمة", hint: "" },
    { id: 5, round: 1, category: "الفيل", type: "سرعة", difficulty: "صعب", timerSeconds: 15, question: "لماذا سُمِّي عام الفيل بهذا الاسم؟", answer: "لأن أبرهة جاء بجيش فيه فيل ليهدم الكعبة", hint: "" },
    { id: 6, round: 1, category: "الفيل", type: "مشترك", difficulty: "متوسط", timerSeconds: 25, question: "ماذا أراد أصحاب الفيل أن يفعلوا؟", answer: "هدم الكعبة المشرفة", hint: "" },
    { id: 7, round: 1, category: "الشمس", type: "سرعة", difficulty: "سهل", timerSeconds: 15, question: 'ما معنى كلمة "ناقة"؟', answer: "أنثى الجمل", hint: "" },
    { id: 8, round: 1, category: "الشمس", type: "مشترك", difficulty: "متوسط", timerSeconds: 25, question: "من نبي قوم ثمود؟", answer: "نبي الله صالح عليه السلام", hint: "" },
    { id: 9, round: 1, category: "تشهد", type: "سرعة", difficulty: "متوسط", timerSeconds: 15, question: "أكمل: التحيات لله والصلوات و...", answer: "الطيبات", hint: "" },
    { id: 10, round: 1, category: "تشهد", type: "مشترك", difficulty: "متوسط", timerSeconds: 25, question: "ماذا نشهد في التشهد؟", answer: "أن لا إله إلا الله وأن محمدًا رسول الله", hint: "" },
    { id: 11, round: 2, category: "عقيدة", type: "سرعة", difficulty: "سهل", timerSeconds: 15, question: "من نبيك؟", answer: "محمد صلى الله عليه وسلم", hint: "" },
    { id: 12, round: 2, category: "عقيدة", type: "مشترك", difficulty: "سهل", timerSeconds: 25, question: "أكمل: إن الدين عند الله ...", answer: "الإسلام", hint: "" },
    { id: 13, round: 2, category: "سيرة", type: "سرعة", difficulty: "صعب", timerSeconds: 15, question: "كم كان عمر النبي ﷺ عندما توفيت أمه؟", answer: "ست سنوات", hint: "" },
    { id: 14, round: 2, category: "سيرة", type: "مشترك", difficulty: "صعب", timerSeconds: 25, question: "من كفل النبي ﷺ بعد وفاة أمه؟", answer: "جده عبد المطلب ثم عمه أبو طالب", hint: "" },
    { id: 15, round: 2, category: "الفيل", type: "سرعة", difficulty: "متوسط", timerSeconds: 15, question: "ماذا أرسل الله على أصحاب الفيل؟", answer: "طيرًا أبابيل", hint: "" },
    { id: 16, round: 2, category: "الفيل", type: "مشترك", difficulty: "متوسط", timerSeconds: 25, question: "ماذا كانت تحمل الطيور؟", answer: "حجارة من سجّيل", hint: "" },
    { id: 17, round: 2, category: "الشمس", type: "سرعة", difficulty: "سهل", timerSeconds: 15, question: "ماذا فعل قوم ثمود بالناقة؟", answer: "عقروها (قتلوها)", hint: "" },
    { id: 18, round: 2, category: "الشمس", type: "مشترك", difficulty: "متوسط", timerSeconds: 25, question: "ما عقوبة قوم ثمود؟", answer: "أهلكهم الله بالصيحة والرجفة", hint: "" },
    { id: 19, round: 2, category: "تشهد", type: "سرعة", difficulty: "سهل", timerSeconds: 15, question: "لمن نقول: السلام عليك أيها النبي؟", answer: "للنبي محمد صلى الله عليه وسلم", hint: "" },
    { id: 20, round: 2, category: "تشهد", type: "مشترك", difficulty: "سهل", timerSeconds: 25, question: "أكمل: أشهد أن لا إله إلا الله وأشهد أن محمدًا ...", answer: "عبده ورسوله", hint: "" },
];
const LIFELINES = [
    { key: "friend", label: "استعانة بصديق", icon: "🙋" },
    { key: "swap", label: "تبديل السؤال", icon: "🔄" },
    { key: "hint", label: "تلميح", icon: "💡" },
];
const AVATAR_COLORS = ["#D4A62A", "#4C9A8C", "#C1502E", "#7A6FBF", "#3E8C6B", "#B8863B"];
const STORAGE_KEY = "quran-quiz-state-v1";
const DIFFICULTY_POINTS = { "سهل": 1, "متوسط": 2, "صعب": 3 };
const DIFFICULTY_META = {
    "سهل": { stars: "⭐", color: "#4C9A8C" },
    "متوسط": { stars: "⭐⭐", color: "#D4A62A" },
    "صعب": { stars: "⭐⭐⭐", color: "#C1502E" },
};
function questionPoints(q) { return DIFFICULTY_POINTS[q === null || q === void 0 ? void 0 : q.difficulty] || 1; }
function questionTimerSeconds(q) { return (q && q.timerSeconds) || (q && q.type === "مشترك" ? 25 : 15); }
/* ------------------------------------------------------------------ */
/*  بطاقة بطل الأسبوع (Canvas) — للتحميل ومشاركتها مع أولياء الأمور     */
/* ------------------------------------------------------------------ */
async function generateMvpCardBlob({ champion, score, weekLabel, dateStr }) {
    try {
        if (document.fonts && document.fonts.ready)
            await document.fonts.ready;
    }
    catch (e) { /* تجاهل */ }
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1125;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "#0F4A41");
    grad.addColorStop(1, "#0B3B34");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(212,166,42,0.55)";
    ctx.lineWidth = 6;
    ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);
    ctx.strokeStyle = "rgba(212,166,42,0.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 46, canvas.width - 92, canvas.height - 92);
    const logoImg = await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = LOGO_DATA_URI;
    });
    let contentTop = 250;
    if (logoImg) {
        const logoW = 230;
        const logoH = logoW * (logoImg.height / logoImg.width);
        ctx.drawImage(logoImg, canvas.width / 2 - logoW / 2, 60, logoW, logoH);
        contentTop = 60 + logoH + 50;
    }
    ctx.textAlign = "center";
    ctx.direction = "rtl";
    ctx.fillStyle = "#E9C766";
    ctx.font = "700 42px Cairo, sans-serif";
    ctx.fillText("بطل الأسبوع", canvas.width / 2, contentTop);
    ctx.fillStyle = "#FBF6E9";
    ctx.font = "900 70px Cairo, sans-serif";
    ctx.fillText(champion, canvas.width / 2, contentTop + 90);
    ctx.fillStyle = "#D4A62A";
    ctx.font = "700 38px Cairo, sans-serif";
    ctx.fillText(`${score} نقطة`, canvas.width / 2, contentTop + 155);
    ctx.fillStyle = "rgba(251,246,233,0.75)";
    ctx.font = "500 27px Tajawal, sans-serif";
    ctx.fillText(`${weekLabel} · ${dateStr}`, canvas.width / 2, contentTop + 210);
    ctx.fillStyle = "rgba(251,246,233,0.5)";
    ctx.font = "500 25px Tajawal, sans-serif";
    ctx.fillText("مسابقة خادم القرآن 🌙", canvas.width / 2, canvas.height - 60);
    return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
}
function downloadMvpCard(week, weekLabel) {
    var _a, _b;
    const champion = week.champion;
    const score = (_b = (_a = week.results.find((r) => r.name === champion)) === null || _a === void 0 ? void 0 : _a.score) !== null && _b !== void 0 ? _b : 0;
    const dateStr = new Date(week.date).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });
    generateMvpCardBlob({ champion, score, weekLabel, dateStr }).then((blob) => {
        if (!blob)
            return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `mvp-${weekLabel.replace(/\s+/g, "-")}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
    });
}
function uid() { return Date.now() + Math.floor(Math.random() * 10000); }
function autoHint(answer) {
    if (!answer)
        return "لا يوجد تلميح";
    const words = answer.trim().split(/\s+/);
    return `تبدأ الإجابة بحرف "${answer.trim()[0]}"، وعدد كلماتها ${words.length}.`;
}
/* ------------------------------------------------------------------ */
/*  المؤثرات الصوتية (Web Audio + نطق عربي) — بلا ملفات خارجية          */
/*  محرك أغنى: نقرات ضوضاء مفلترة، أجراس متناغمة، صدى، تشويه للبازر    */
/* ------------------------------------------------------------------ */
let audioCtx = null;
let reverbNode = null;
function getCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC)
        return null;
    if (!audioCtx)
        audioCtx = new AC();
    if (audioCtx.state === "suspended")
        audioCtx.resume();
    return audioCtx;
}
function createReverbImpulse(ctx, duration = 1.4, decay = 2.8) {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++)
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
    return impulse;
}
function getReverb() {
    const ctx = getCtx();
    if (!ctx)
        return null;
    if (!reverbNode) {
        reverbNode = ctx.createConvolver();
        reverbNode.buffer = createReverbImpulse(ctx);
        reverbNode.connect(ctx.destination);
    }
    return reverbNode;
}
function createNoiseBuffer(ctx, duration) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++)
        data[i] = Math.random() * 2 - 1;
    return buffer;
}
/** نقرة ضوضاء مفلترة — أساس أصوات النرد والتِك الواقعية */
function playNoiseClick(startTime, freq = 2000, q = 6, duration = 0.04, gainPeak = 0.3) {
    const ctx = getCtx();
    if (!ctx)
        return;
    const buffer = createNoiseBuffer(ctx, duration);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = ctx.createGain();
    const t0 = ctx.currentTime + startTime;
    gain.gain.setValueAtTime(gainPeak, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
}
/** نغمة جرس دافئة بتوافقيات خفيفة وصدى — لتأثير الإجابة الصحيحة */
function playBellTone(freq, startTime, duration, gainPeak) {
    const ctx = getCtx();
    if (!ctx)
        return;
    const reverb = getReverb();
    const t0 = ctx.currentTime + startTime;
    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.value = freq;
    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.value = freq * 2.01;
    const g1 = ctx.createGain();
    const g2 = ctx.createGain();
    g1.gain.setValueAtTime(0, t0);
    g1.gain.linearRampToValueAtTime(gainPeak, t0 + 0.012);
    g1.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    g2.gain.setValueAtTime(0, t0);
    g2.gain.linearRampToValueAtTime(gainPeak * 0.22, t0 + 0.012);
    g2.gain.exponentialRampToValueAtTime(0.001, t0 + duration * 0.55);
    const dry = ctx.createGain();
    dry.gain.value = 0.8;
    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(dry);
    g2.connect(dry);
    dry.connect(ctx.destination);
    if (reverb) {
        const wet = ctx.createGain();
        wet.gain.value = 0.5;
        g1.connect(wet);
        wet.connect(reverb);
    }
    osc1.start(t0);
    osc1.stop(t0 + duration + 0.05);
    osc2.start(t0);
    osc2.stop(t0 + duration * 0.55 + 0.05);
}
function makeDistortionCurve(amount = 30) {
    const n = 44100;
    const curve = new Float32Array(n);
    const deg = Math.PI / 180;
    for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
}
/** حفيف نرد واقعي: نقرات متسارعة ثم استقرار */
function playDiceSound() {
    let t = 0;
    const clicks = 9;
    for (let i = 0; i < clicks; i++) {
        t += 0.045 + Math.random() * 0.03;
        const freq = 1500 + Math.random() * 2600;
        playNoiseClick(t, freq, 9, 0.032, 0.22 + Math.random() * 0.08);
    }
    playNoiseClick(t + 0.09, 260, 2, 0.14, 0.28);
}
/** جرس دافئ صاعد بأربع نغمات + صدى — إجابة صحيحة */
function playCorrectSound() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => playBellTone(freq, i * 0.09, 0.5, 0.24));
}
/** بازر مشوَّه بنبرة هابطة — إجابة خاطئة */
function playWrongSound() {
    const ctx = getCtx();
    if (!ctx)
        return;
    const t0 = ctx.currentTime;
    [0, -7].forEach((detune) => {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.detune.value = detune;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 850;
        const shaper = ctx.createWaveShaper();
        shaper.curve = makeDistortionCurve(28);
        shaper.oversample = "2x";
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(190, t0);
        osc.frequency.exponentialRampToValueAtTime(85, t0 + 0.45);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.2, t0 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.5);
        osc.connect(filter);
        filter.connect(shaper);
        shaper.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.55);
    });
}
/** نقرة تِك ناعمة عالية للعدّاد */
function playTickSound() {
    playNoiseClick(0, 3200, 14, 0.03, 0.16);
}
/** إنذار صافرة متأرجحة — انتهاء الوقت */
function playTimeUpSound() {
    const ctx = getCtx();
    if (!ctx)
        return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(440, t0);
    osc.frequency.linearRampToValueAtTime(660, t0 + 0.22);
    osc.frequency.linearRampToValueAtTime(440, t0 + 0.44);
    osc.frequency.linearRampToValueAtTime(660, t0 + 0.66);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.22, t0 + 0.04);
    gain.gain.setValueAtTime(0.22, t0 + 0.8);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 1.0);
    osc.start(t0);
    osc.stop(t0 + 1.05);
}
/** تصفيق احتفالي — لحظة تتويج بطل الأسبوع */
function playApplauseSound() {
    const claps = 24;
    for (let i = 0; i < claps; i++) {
        const t = Math.random() * 1.3;
        const freq = 1800 + Math.random() * 2600;
        playNoiseClick(t, freq, 3, 0.05, 0.1 + Math.random() * 0.08);
    }
}
function speakArabic(text) {
    try {
        if (!window.speechSynthesis)
            return;
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "ar-SA";
        utter.rate = 1;
        utter.pitch = 1;
        const voices = window.speechSynthesis.getVoices();
        const arVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("ar"));
        if (arVoice)
            utter.voice = arVoice;
        window.speechSynthesis.speak(utter);
    }
    catch (e) {
        /* المتصفح لا يدعم النطق */
    }
}
/* ------------------------------------------------------------------ */
/*  المكوّن الرئيسي                                                    */
/* ------------------------------------------------------------------ */
function App() {
    const [loaded, setLoaded] = useState(false);
    const [screen, setScreen] = useState("setup"); // setup | play | end
    const [contestants, setContestants] = useState([
        { id: uid(), name: "" },
        { id: uid(), name: "" },
    ]);
    const [questions, setQuestions] = useState(DEFAULT_QUESTIONS);
    const [pool, setPool] = useState([]);
    const [scores, setScores] = useState({});
    const [askedCount, setAskedCount] = useState({});
    const [current, setCurrent] = useState(null);
    const [targets, setTargets] = useState([]);
    const [revealed, setRevealed] = useState(false);
    const [lifelinesUsed, setLifelinesUsed] = useState({ friend: false, swap: false, hint: false });
    const [hintText, setHintText] = useState(null);
    const [friendBanner, setFriendBanner] = useState(false);
    const [selected, setSelected] = useState([]);
    const [marks, setMarks] = useState({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [timerActive, setTimerActive] = useState(false);
    const [confetti, setConfetti] = useState(false);
    const [drawing, setDrawing] = useState(false);
    const [editingRound, setEditingRound] = useState(1);
    const [soundOn, setSoundOn] = useState(true);
    const [seasonTotals, setSeasonTotals] = useState({});
    const [weekHistory, setWeekHistory] = useState([]);
    const saveTimer = useRef(null);
    /* ---------- عداد الوقت: يبدأ من جديد مع كل سؤال ---------- */
    useEffect(() => {
        if (current) {
            setTimeLeft(questionTimerSeconds(current));
            setTimerActive(true);
        }
        else {
            setTimerActive(false);
            setTimeLeft(0);
        }
    }, [current]);
    useEffect(() => {
        if (revealed)
            setTimerActive(false);
    }, [revealed]);
    useEffect(() => {
        if (!timerActive)
            return;
        if (timeLeft <= 0) {
            if (soundOn) {
                playTimeUpSound();
                speakArabic("انتهى الوقت");
            }
            setTimerActive(false);
            return;
        }
        const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
        return () => clearTimeout(id);
    }, [timerActive, timeLeft, soundOn]);
    useEffect(() => {
        if (timerActive && timeLeft > 0 && timeLeft <= 5 && soundOn)
            playTickSound();
    }, [timeLeft, timerActive, soundOn]);
    const toggleTimer = () => {
        if (!current || revealed || timeLeft <= 0)
            return;
        setTimerActive((a) => !a);
    };
    /* ---------- تحميل/حفظ الحالة ---------- */
    useEffect(() => {
        (async () => {
            try {
                const res = await window.storage.get(STORAGE_KEY, false);
                if (res && res.value) {
                    const s = JSON.parse(res.value);
                    if (s.contestants)
                        setContestants(s.contestants);
                    if (s.questions)
                        setQuestions(s.questions);
                    if (s.pool)
                        setPool(s.pool);
                    if (s.scores)
                        setScores(s.scores);
                    if (s.askedCount)
                        setAskedCount(s.askedCount);
                    if (s.lifelinesUsed)
                        setLifelinesUsed(s.lifelinesUsed);
                    if (s.seasonTotals)
                        setSeasonTotals(s.seasonTotals);
                    if (s.weekHistory)
                        setWeekHistory(s.weekHistory);
                    if (s.screen)
                        setScreen(s.screen);
                }
            }
            catch (e) {
                /* لا توجد بيانات محفوظة بعد */
            }
            finally {
                setLoaded(true);
            }
        })();
    }, []);
    useEffect(() => {
        if (!loaded)
            return;
        if (saveTimer.current)
            clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(async () => {
            try {
                await window.storage.set(STORAGE_KEY, JSON.stringify({ contestants, questions, pool, scores, askedCount, lifelinesUsed, seasonTotals, weekHistory, screen }), false);
            }
            catch (e) {
                /* تجاهل فشل الحفظ */
            }
        }, 300);
    }, [contestants, questions, pool, scores, askedCount, lifelinesUsed, seasonTotals, weekHistory, screen, loaded]);
    /* ---------- إعداد المتسابقين ---------- */
    const addContestant = () => setContestants((c) => [...c, { id: uid(), name: "" }]);
    const removeContestant = (id) => setContestants((c) => (c.length > 2 ? c.filter((x) => x.id !== id) : c));
    const renameContestant = (id, name) => setContestants((c) => c.map((x) => (x.id === id ? { ...x, name } : x)));
    /* ---------- تحرير الأسئلة ---------- */
    const updateQuestion = (id, field, value) => setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, [field]: value } : q)));
    const deleteQuestion = (id) => setQuestions((qs) => qs.filter((q) => q.id !== id));
    const addQuestion = (round) => setQuestions((qs) => [
        ...qs,
        { id: uid(), round, category: "فئة جديدة", type: "سرعة", difficulty: "سهل", timerSeconds: 15, question: "", answer: "", hint: "" },
    ]);
    /* ---------- بدء المسابقة ---------- */
    const startGame = () => {
        const names = contestants.filter((c) => c.name.trim());
        if (names.length < 2)
            return;
        const validQuestions = questions.filter((q) => q.question.trim() && q.answer.trim());
        if (validQuestions.length === 0)
            return;
        setContestants(names);
        const initScores = {};
        const initAsked = {};
        names.forEach((c) => { initScores[c.id] = 0; initAsked[c.id] = 0; });
        setScores(initScores);
        setAskedCount(initAsked);
        setPool(validQuestions.map((q) => q.id));
        setLifelinesUsed({ friend: false, swap: false, hint: false });
        setCurrent(null);
        setTargets([]);
        setRevealed(false);
        setSelected([]);
        setMarks({});
        setScreen("play");
    };
    const resetGame = () => {
        const initScores = {};
        const initAsked = {};
        contestants.forEach((c) => { initScores[c.id] = 0; initAsked[c.id] = 0; });
        setScores(initScores);
        setAskedCount(initAsked);
        setPool(questions.filter((q) => q.question.trim() && q.answer.trim()).map((q) => q.id));
        setLifelinesUsed({ friend: false, swap: false, hint: false });
        setCurrent(null);
        setTargets([]);
        setRevealed(false);
        setHintText(null);
        setSelected([]);
        setMarks({});
        setScreen("play");
    };
    const backToSetup = () => setScreen("setup");
    const goLeague = () => setScreen("league");
    /* ---------- أرشفة نتيجة الأسبوع في الدوري ---------- */
    const archiveWeek = () => {
        var _a;
        if (soundOn) {
            playCorrectSound();
            playApplauseSound();
            speakArabic("مبروك لبطل الأسبوع");
        }
        const results = ranked.map((r) => ({ name: r.name.trim(), score: r.score }));
        const champion = ((_a = results[0]) === null || _a === void 0 ? void 0 : _a.name) || "";
        setSeasonTotals((totals) => {
            const next = { ...totals };
            results.forEach((r) => { next[r.name] = (next[r.name] || 0) + r.score; });
            return next;
        });
        setWeekHistory((h) => [
            { id: uid(), date: new Date().toISOString(), results, champion },
            ...h,
        ].slice(0, 30));
        setScreen("league");
    };
    const resetLeague = () => {
        setSeasonTotals({});
        setWeekHistory([]);
    };
    /* ---------- اختيار عادل لمن يُوجَّه إليه السؤال ---------- */
    const pickTargets = useCallback((count) => {
        setAskedCount((asked) => {
            const pool2 = [...contestants];
            const picked = [];
            const nextAsked = { ...asked };
            for (let i = 0; i < count && pool2.length > 0; i++) {
                const minCount = Math.min(...pool2.map((c) => nextAsked[c.id] || 0));
                const candidates = pool2.filter((c) => (nextAsked[c.id] || 0) === minCount);
                const chosen = candidates[Math.floor(Math.random() * candidates.length)];
                picked.push(chosen.id);
                nextAsked[chosen.id] = (nextAsked[chosen.id] || 0) + 1;
                const idx = pool2.findIndex((c) => c.id === chosen.id);
                pool2.splice(idx, 1);
            }
            setTargets(picked);
            return nextAsked;
        });
    }, [contestants]);
    /* ---------- سحب سؤال ---------- */
    const drawQuestion = useCallback(() => {
        if (pool.length === 0)
            return;
        if (soundOn)
            playDiceSound();
        setDrawing(true);
        setRevealed(false);
        setHintText(null);
        setSelected([]);
        setMarks({});
        setTimeout(() => {
            const idx = Math.floor(Math.random() * pool.length);
            const qid = pool[idx];
            const q = questions.find((x) => x.id === qid);
            setCurrent(q);
            setPool((p) => p.filter((x) => x !== qid));
            pickTargets(q.type === "مشترك" ? 2 : 1);
            setDrawing(false);
        }, 650);
    }, [pool, questions, pickTargets, soundOn]);
    /* ---------- الوسائل المساعدة ---------- */
    const useLifeline = (key) => {
        if (lifelinesUsed[key] || !current)
            return;
        if (key === "friend") {
            setFriendBanner(true);
            setTimeout(() => setFriendBanner(false), 4000);
            setLifelinesUsed((l) => ({ ...l, friend: true }));
        }
        else if (key === "hint") {
            setHintText(current.hint && current.hint.trim() ? current.hint : autoHint(current.answer));
            setLifelinesUsed((l) => ({ ...l, hint: true }));
        }
        else if (key === "swap") {
            if (pool.length === 0)
                return;
            if (soundOn)
                playDiceSound();
            setLifelinesUsed((l) => ({ ...l, swap: true }));
            setRevealed(false);
            setHintText(null);
            setSelected([]);
            setMarks({});
            setDrawing(true);
            setTimeout(() => {
                const idx = Math.floor(Math.random() * pool.length);
                const qid = pool[idx];
                const q = questions.find((x) => x.id === qid);
                setCurrent(q);
                setPool((p) => p.filter((x) => x !== qid));
                pickTargets(q.type === "مشترك" ? 2 : 1);
                setDrawing(false);
            }, 650);
        }
    };
    /* ---------- التسجيل: كل متسابق يُصحَّح له بشكل مستقل ---------- */
    const maxSelectable = (current === null || current === void 0 ? void 0 : current.type) === "مشترك" ? 2 : 1;
    const toggleSelect = (id) => {
        setMarks({});
        setSelected((s) => {
            if (s.includes(id))
                return s.filter((x) => x !== id);
            if (s.length >= maxSelectable)
                return s;
            return [...s, id];
        });
    };
    const setMark = (id, value) => setMarks((m) => ({ ...m, [id]: value }));
    const allMarked = selected.length > 0 && selected.every((id) => marks[id]);
    const applyMarks = () => {
        if (!allMarked)
            return;
        const points = questionPoints(current);
        const correctIds = selected.filter((id) => marks[id] === "correct");
        const anyCorrect = correctIds.length > 0;
        if (soundOn) {
            if (anyCorrect) {
                playCorrectSound();
                speakArabic("إجابة صحيحة");
            }
            else {
                playWrongSound();
                speakArabic("إجابة خاطئة");
            }
        }
        if (correctIds.length > 0) {
            setScores((sc) => {
                const next = { ...sc };
                correctIds.forEach((id) => (next[id] = (next[id] || 0) + points));
                return next;
            });
        }
        if (anyCorrect) {
            setConfetti(true);
            setTimeout(() => setConfetti(false), 1600);
        }
        setTimeout(() => {
            setCurrent(null);
            setTargets([]);
            setRevealed(false);
            setSelected([]);
            setMarks({});
            setHintText(null);
            if (pool.length === 0)
                setScreen("end");
        }, anyCorrect ? 700 : 300);
    };
    /* ---------- ترتيب المتصدرين ---------- */
    const ranked = [...contestants]
        .map((c) => ({ ...c, score: scores[c.id] || 0 }))
        .sort((a, b) => b.score - a.score);
    const maxScore = Math.max(1, ...ranked.map((r) => r.score));
    if (!loaded) {
        return (React.createElement("div", { style: { ...styles.app, alignItems: "center", justifyContent: "center" } },
            React.createElement(FontImport, null),
            React.createElement("div", { style: { color: "#E9C766", fontFamily: "Cairo, sans-serif" } }, "...\u062C\u0627\u0631\u0650 \u0627\u0644\u062A\u062D\u0645\u064A\u0644")));
    }
    return (React.createElement("div", { style: styles.app, dir: "rtl" },
        React.createElement(FontImport, null),
        React.createElement(PatternBg, null),
        screen === "setup" && (React.createElement(SetupScreen, { contestants: contestants, addContestant: addContestant, removeContestant: removeContestant, renameContestant: renameContestant, questions: questions, editingRound: editingRound, setEditingRound: setEditingRound, updateQuestion: updateQuestion, deleteQuestion: deleteQuestion, addQuestion: addQuestion, startGame: startGame, goLeague: goLeague, hasLeague: weekHistory.length > 0, seasonLeader: Object.entries(seasonTotals).sort((a, b) => b[1] - a[1])[0] })),
        screen === "play" && (React.createElement(PlayScreen, { ranked: ranked, maxScore: maxScore, pool: pool, total: questions.filter((q) => q.question.trim() && q.answer.trim()).length, current: current, targets: targets, contestantsById: Object.fromEntries(contestants.map((c) => [c.id, c])), drawing: drawing, revealed: revealed, onReveal: () => { setRevealed(true); setSelected(targets); setMarks({}); }, drawQuestion: drawQuestion, lifelinesUsed: lifelinesUsed, useLifeline: useLifeline, hintText: hintText, friendBanner: friendBanner, contestants: contestants, selected: selected, toggleSelect: toggleSelect, maxSelectable: maxSelectable, marks: marks, setMark: setMark, allMarked: allMarked, applyMarks: applyMarks, timeLeft: timeLeft, timerActive: timerActive, toggleTimer: toggleTimer, soundOn: soundOn, setSoundOn: setSoundOn, confetti: confetti, backToSetup: backToSetup })),
        screen === "end" && (React.createElement(EndScreen, { ranked: ranked, resetGame: resetGame, backToSetup: backToSetup, archiveWeek: archiveWeek })),
        screen === "league" && (React.createElement(LeagueScreen, { seasonTotals: seasonTotals, weekHistory: weekHistory, resetLeague: resetLeague, backToSetup: backToSetup }))));
}
/* ------------------------------------------------------------------ */
/*  شاشة الإعداد                                                       */
/* ------------------------------------------------------------------ */
function SetupScreen({ contestants, addContestant, removeContestant, renameContestant, questions, editingRound, setEditingRound, updateQuestion, deleteQuestion, addQuestion, startGame, goLeague, hasLeague, seasonLeader, }) {
    const roundQuestions = questions.filter((q) => q.round === editingRound);
    const canStart = contestants.filter((c) => c.name.trim()).length >= 2;
    return (React.createElement("div", { style: styles.screen },
        React.createElement("header", { style: styles.header },
            React.createElement("div", { style: styles.starMark },
                React.createElement("img", { src: LOGO_DATA_URI, alt: "\u062E\u0627\u062F\u0645 \u0627\u0644\u0642\u0631\u0622\u0646", style: styles.logoImg })),
            React.createElement("h1", { style: styles.title }, "\u0645\u0633\u0627\u0628\u0642\u0629 \u062E\u0627\u062F\u0645 \u0627\u0644\u0642\u0631\u0622\u0646"),
            React.createElement("p", { style: styles.subtitle }, "\u0639\u0642\u064A\u062F\u0629 \u00B7 \u0633\u064A\u0631\u0629 \u00B7 \u062D\u062F\u064A\u062B \u00B7 \u062A\u0641\u0633\u064A\u0631 \u00B7 \u0641\u0642\u0647"),
            React.createElement("button", { style: styles.leagueEntryBtn, onClick: goLeague },
                "\uD83C\uDFC6 \u0627\u0644\u062F\u0648\u0631\u064A \u0627\u0644\u0623\u0633\u0628\u0648\u0639\u064A ",
                hasLeague ? "" : "(ابدأ أول أسبوع!)"),
            seasonLeader && (React.createElement("p", { style: styles.seasonTeaser },
                "\uD83D\uDC51 \u0627\u0644\u0645\u062A\u0635\u062F\u0631 \u0627\u0644\u062D\u0627\u0644\u064A: ",
                seasonLeader[0],
                " \u2014 ",
                seasonLeader[1],
                " \u0646\u0642\u0637\u0629"))),
        React.createElement("section", { style: styles.card },
            React.createElement("h2", { style: styles.cardTitle }, "\uD83D\uDC65 \u0627\u0644\u0645\u062A\u0646\u0627\u0641\u0633\u0648\u0646"),
            contestants.map((c, i) => (React.createElement("div", { key: c.id, style: styles.contestantRow },
                React.createElement("div", { style: { ...styles.avatarSmall, background: AVATAR_COLORS[i % AVATAR_COLORS.length] } }, c.name.trim() ? c.name.trim()[0] : i + 1),
                React.createElement("input", { style: styles.input, placeholder: `اسم المتسابق ${i + 1}`, value: c.name, onChange: (e) => renameContestant(c.id, e.target.value) }),
                contestants.length > 2 && (React.createElement("button", { style: styles.iconBtnDanger, onClick: () => removeContestant(c.id) }, "\u2715"))))),
            React.createElement("button", { style: styles.btnOutline, onClick: addContestant }, "+ \u0625\u0636\u0627\u0641\u0629 \u0645\u062A\u0633\u0627\u0628\u0642")),
        React.createElement("section", { style: styles.card },
            React.createElement("div", { style: styles.rowBetween },
                React.createElement("h2", { style: styles.cardTitle }, "\uD83D\uDCDD \u0628\u0646\u0643 \u0627\u0644\u0623\u0633\u0626\u0644\u0629"),
                React.createElement("div", { style: styles.roundToggle }, [1, 2].map((r) => (React.createElement("button", { key: r, onClick: () => setEditingRound(r), style: { ...styles.roundBtn, ...(editingRound === r ? styles.roundBtnActive : {}) } },
                    "\u0627\u0644\u062C\u0648\u0644\u0629 ",
                    r))))),
            roundQuestions.map((q) => (React.createElement("div", { key: q.id, style: styles.qEditCard },
                React.createElement("div", { style: styles.rowBetween },
                    React.createElement("div", { style: { ...styles.rowGap, flexWrap: "wrap" } },
                        React.createElement("input", { style: styles.miniInput, value: q.category, onChange: (e) => updateQuestion(q.id, "category", e.target.value), placeholder: "\u0627\u0644\u0641\u0626\u0629" }),
                        React.createElement("select", { style: styles.miniInput, value: q.type, onChange: (e) => updateQuestion(q.id, "type", e.target.value) },
                            React.createElement("option", { value: "\u0633\u0631\u0639\u0629" }, "\u26A1 \u0633\u0631\u0639\u0629"),
                            React.createElement("option", { value: "\u0645\u0634\u062A\u0631\u0643" }, "\uD83E\uDD1D \u0645\u0634\u062A\u0631\u0643")),
                        React.createElement("select", { style: styles.miniInput, value: q.difficulty || "سهل", onChange: (e) => updateQuestion(q.id, "difficulty", e.target.value) },
                            React.createElement("option", { value: "\u0633\u0647\u0644" }, "\u2B50 \u0633\u0647\u0644 (1)"),
                            React.createElement("option", { value: "\u0645\u062A\u0648\u0633\u0637" }, "\u2B50\u2B50 \u0645\u062A\u0648\u0633\u0637 (2)"),
                            React.createElement("option", { value: "\u0635\u0639\u0628" }, "\u2B50\u2B50\u2B50 \u0635\u0639\u0628 (3)")),
                        React.createElement("input", { type: "number", min: "5", max: "120", style: { ...styles.miniInput, width: 70 }, value: q.timerSeconds || questionTimerSeconds(q), onChange: (e) => updateQuestion(q.id, "timerSeconds", Number(e.target.value) || 15), title: "\u0645\u062F\u0629 \u0627\u0644\u0639\u062F\u0627\u062F \u0628\u0627\u0644\u062B\u0648\u0627\u0646\u064A" })),
                    React.createElement("button", { style: styles.iconBtnDanger, onClick: () => deleteQuestion(q.id) }, "\uD83D\uDDD1")),
                React.createElement("textarea", { style: styles.textarea, placeholder: "\u0646\u0635 \u0627\u0644\u0633\u0624\u0627\u0644", value: q.question, onChange: (e) => updateQuestion(q.id, "question", e.target.value) }),
                React.createElement("textarea", { style: styles.textarea, placeholder: "\u0627\u0644\u0625\u062C\u0627\u0628\u0629 \u0627\u0644\u0635\u062D\u064A\u062D\u0629", value: q.answer, onChange: (e) => updateQuestion(q.id, "answer", e.target.value) }),
                React.createElement("input", { style: styles.input, placeholder: "\u062A\u0644\u0645\u064A\u062D \u0645\u062E\u0635\u0635 (\u0627\u062E\u062A\u064A\u0627\u0631\u064A)", value: q.hint, onChange: (e) => updateQuestion(q.id, "hint", e.target.value) })))),
            React.createElement("button", { style: styles.btnOutline, onClick: () => addQuestion(editingRound) },
                "+ \u0625\u0636\u0627\u0641\u0629 \u0633\u0624\u0627\u0644 \u0644\u0644\u062C\u0648\u0644\u0629 ",
                editingRound)),
        React.createElement("button", { style: { ...styles.btnGold, opacity: canStart ? 1 : 0.5, position: "sticky", bottom: 16 }, disabled: !canStart, onClick: startGame },
            "\uD83D\uDE80 \u0627\u0628\u062F\u0623 \u0627\u0644\u0645\u0633\u0627\u0628\u0642\u0629 (",
            questions.filter((q) => q.question.trim() && q.answer.trim()).length,
            " \u0633\u0624\u0627\u0644\u064B\u0627 \u062C\u0627\u0647\u0632\u064B\u0627)")));
}
/* ------------------------------------------------------------------ */
/*  شاشة اللعب                                                         */
/* ------------------------------------------------------------------ */
function PlayScreen({ ranked, maxScore, pool, total, current, targets, contestantsById, drawing, revealed, onReveal, drawQuestion, lifelinesUsed, useLifeline, hintText, friendBanner, contestants, selected, toggleSelect, marks, setMark, allMarked, applyMarks, timeLeft, timerActive, toggleTimer, soundOn, setSoundOn, confetti, backToSetup, }) {
    const diffMeta = current ? DIFFICULTY_META[current.difficulty] || DIFFICULTY_META["سهل"] : null;
    const points = current ? questionPoints(current) : 1;
    const maxTime = current ? questionTimerSeconds(current) : 15;
    const timerPct = maxTime > 0 ? (timeLeft / maxTime) * 100 : 0;
    const timerColor = timeLeft <= 5 ? CORAL : timeLeft <= maxTime / 2 ? GOLD : TEAL;
    return (React.createElement("div", { style: styles.screen },
        confetti && React.createElement(Confetti, null),
        friendBanner && (React.createElement("div", { style: styles.friendBanner }, "\uD83D\uDE4B \u0627\u0633\u062A\u0639\u0627\u0646\u0629 \u0628\u0635\u062F\u064A\u0642 \u0645\u0646 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629 \u2014 \u0627\u062E\u062A\u0627\u0631\u0648\u0627 \u0645\u0646 \u064A\u0633\u0627\u0639\u062F \u0627\u0644\u0622\u0646!")),
        React.createElement("div", { style: styles.topBar },
            React.createElement("button", { style: styles.linkBtn, onClick: backToSetup }, "\u2699 \u0625\u0639\u062F\u0627\u062F"),
            React.createElement("div", { style: styles.rowGap },
                React.createElement("button", { style: styles.soundBtn, onClick: () => setSoundOn((s) => !s) }, soundOn ? "🔊" : "🔇"),
                React.createElement("div", { style: styles.progressPill },
                    "\u0627\u0644\u0645\u062A\u0628\u0642\u064A ",
                    pool.length,
                    " / ",
                    total))),
        React.createElement(Scoreboard, { ranked: ranked, maxScore: maxScore }),
        React.createElement("div", { style: styles.drawArea },
            !current && !drawing && (React.createElement(React.Fragment, null,
                React.createElement("button", { style: styles.starButton, onClick: drawQuestion, disabled: pool.length === 0 },
                    React.createElement(StarIcon, { size: 110 }),
                    React.createElement("span", { style: styles.starButtonText }, "\u0627\u0633\u062D\u0628 \u0631\u0642\u0645\u064B\u0627")),
                React.createElement("p", { style: styles.hintSmall }, "\u0627\u0636\u063A\u0637 \u0639\u0644\u0649 \u0627\u0644\u0646\u062C\u0645\u0629 \u0644\u0633\u062D\u0628 \u0633\u0624\u0627\u0644 \u0639\u0634\u0648\u0627\u0626\u064A"))),
            drawing && (React.createElement("div", { style: styles.drawingWrap },
                React.createElement("div", { style: styles.spinner }),
                React.createElement("p", { style: styles.hintSmall }, "...\u062C\u0627\u0631\u064D \u0627\u0644\u0633\u062D\u0628"))),
            current && !drawing && (React.createElement("div", { style: styles.qCard, className: "flip-in" },
                React.createElement("div", { style: styles.qBadgesRow },
                    React.createElement("span", { style: styles.categoryBadge }, current.category),
                    React.createElement("span", { style: current.type === "مشترك" ? styles.typeBadgeShared : styles.typeBadgeSpeed }, current.type === "مشترك" ? "🤝 مشترك" : "⚡ سرعة"),
                    React.createElement("span", { style: { ...styles.diffBadge, background: `${diffMeta.color}22`, color: diffMeta.color } },
                        diffMeta.stars,
                        " ",
                        current.difficulty,
                        " (+",
                        points,
                        ")")),
                !revealed && (React.createElement("div", { style: styles.timerRow },
                    React.createElement("button", { style: styles.timerToggleBtn, onClick: toggleTimer }, timerActive ? "⏸" : "▶️"),
                    React.createElement("div", { style: styles.timerTrack },
                        React.createElement("div", { style: { ...styles.timerFill, width: `${Math.max(0, timerPct)}%`, background: timerColor } })),
                    React.createElement("div", { style: { ...styles.timerNum, color: timerColor } },
                        timeLeft,
                        "\u062B"))),
                React.createElement("p", { style: styles.qText }, current.question),
                targets.length > 0 && (React.createElement("div", { style: styles.targetBox },
                    "\uD83C\uDFAF \u0627\u0644\u0633\u0624\u0627\u0644 \u0645\u0648\u062C\u0651\u0647 \u0625\u0644\u0649: ",
                    targets.map((id) => { var _a; return (_a = contestantsById[id]) === null || _a === void 0 ? void 0 : _a.name; }).filter(Boolean).join(" و "))),
                hintText && React.createElement("div", { style: styles.hintBox },
                    "\uD83D\uDCA1 ",
                    hintText),
                React.createElement("div", { style: styles.lifelinesRow }, LIFELINES.map((l) => (React.createElement("button", { key: l.key, onClick: () => useLifeline(l.key), disabled: lifelinesUsed[l.key] || (l.key === "swap" && pool.length === 0), style: {
                        ...styles.lifelineBtn,
                        ...(lifelinesUsed[l.key] ? styles.lifelineBtnUsed : {}),
                    } },
                    React.createElement("span", { style: { fontSize: 20 } }, l.icon),
                    React.createElement("span", { style: { fontSize: 11 } }, l.label))))),
                !revealed ? (React.createElement("button", { style: styles.btnGold, onClick: onReveal }, "\uD83D\uDC41 \u0625\u0638\u0647\u0627\u0631 \u0627\u0644\u0625\u062C\u0627\u0628\u0629")) : (React.createElement(React.Fragment, null,
                    React.createElement("div", { style: styles.answerBox },
                        "\u2705 ",
                        current.answer),
                    React.createElement("p", { style: styles.pickLabel }, current.type === "مشترك"
                        ? "من أجاب فعليًا؟ (تقدر تغيّر الاختيار)"
                        : "من أجاب فعليًا؟ (تقدر تغيّر الاختيار)"),
                    React.createElement("div", { style: styles.avatarRow }, contestants.map((c, i) => (React.createElement("button", { key: c.id, onClick: () => toggleSelect(c.id), style: {
                            ...styles.avatarBig,
                            background: AVATAR_COLORS[i % AVATAR_COLORS.length],
                            ...(selected.includes(c.id) ? styles.avatarSelected : {}),
                        } },
                        c.name[0],
                        React.createElement("span", { style: styles.avatarName }, c.name))))),
                    selected.length > 0 && (React.createElement("div", { style: styles.marksBox },
                        React.createElement("p", { style: styles.pickLabel }, "\u0635\u062D\u0651\u062D \u0644\u0643\u0644 \u0645\u062A\u0633\u0627\u0628\u0642 \u0639\u0644\u0649 \u062D\u0650\u062F\u0629:"),
                        selected.map((id) => {
                            const c = contestants.find((x) => x.id === id);
                            if (!c)
                                return null;
                            const m = marks[id];
                            return (React.createElement("div", { key: id, style: styles.markRow },
                                React.createElement("div", { style: styles.markName }, c.name),
                                React.createElement("button", { onClick: () => setMark(id, "correct"), style: { ...styles.markBtn, ...(m === "correct" ? styles.markBtnCorrect : {}) } }, "\u2705 \u0635\u062D"),
                                React.createElement("button", { onClick: () => setMark(id, "wrong"), style: { ...styles.markBtn, ...(m === "wrong" ? styles.markBtnWrong : {}) } }, "\u274C \u063A\u0644\u0637")));
                        }))),
                    React.createElement("button", { style: { ...styles.btnGold, opacity: allMarked ? 1 : 0.5 }, disabled: !allMarked, onClick: applyMarks }, "\u27A1 \u0627\u0644\u0633\u0624\u0627\u0644 \u0627\u0644\u062A\u0627\u0644\u064A"))))),
            !current && pool.length === 0 && !drawing && (React.createElement("p", { style: styles.hintSmall }, "\u0627\u0646\u062A\u0647\u062A \u0643\u0644 \u0627\u0644\u0623\u0633\u0626\u0644\u0629 \uD83C\uDF8A")))));
}
/* ------------------------------------------------------------------ */
/*  لوحة المتصدرين                                                     */
/* ------------------------------------------------------------------ */
function Scoreboard({ ranked, maxScore }) {
    return (React.createElement("div", { style: styles.scoreboard }, ranked.map((c, i) => (React.createElement("div", { key: c.id, style: styles.scoreRow },
        React.createElement("div", { style: styles.scoreRank }, i === 0 && c.score > 0 ? "👑" : i + 1),
        React.createElement("div", { style: { ...styles.avatarSmall, background: AVATAR_COLORS[ranked.indexOf(c) % AVATAR_COLORS.length] } }, c.name[0]),
        React.createElement("div", { style: styles.scoreBarTrack },
            React.createElement("div", { style: {
                    ...styles.scoreBarFill,
                    width: `${Math.max(6, (c.score / maxScore) * 100)}%`,
                } }),
            React.createElement("span", { style: styles.scoreBarLabel }, c.name)),
        React.createElement("div", { style: styles.scoreNum }, c.score))))));
}
/* ------------------------------------------------------------------ */
/*  شاشة النهاية                                                       */
/* ------------------------------------------------------------------ */
function EndScreen({ ranked, resetGame, backToSetup, archiveWeek }) {
    const winner = ranked[0];
    return (React.createElement("div", { style: { ...styles.screen, alignItems: "center", textAlign: "center" } },
        React.createElement(Confetti, null),
        React.createElement("div", { style: { marginTop: 40 } },
            React.createElement("div", { style: { fontSize: 64 } }, "\uD83C\uDFC6"),
            React.createElement("h1", { style: styles.title }, "\u0627\u0646\u062A\u0647\u062A \u0627\u0644\u0645\u0633\u0627\u0628\u0642\u0629!"),
            winner && React.createElement("p", { style: styles.subtitle },
                "\u0627\u0644\u0641\u0627\u0626\u0632: ",
                winner.name,
                " \u0628\u0640 ",
                winner.score,
                " \u0646\u0642\u0637\u0629")),
        React.createElement("div", { style: { ...styles.card, width: "100%", marginTop: 24 } }, ranked.map((c, i) => (React.createElement("div", { key: c.id, style: styles.scoreRow },
            React.createElement("div", { style: styles.scoreRank }, ["🥇", "🥈", "🥉"][i] || i + 1),
            React.createElement("div", { style: { ...styles.avatarSmall, background: AVATAR_COLORS[i % AVATAR_COLORS.length] } }, c.name[0]),
            React.createElement("div", { style: { flex: 1, textAlign: "right", color: "#FBF6E9", fontFamily: "Cairo" } }, c.name),
            React.createElement("div", { style: styles.scoreNum }, c.score))))),
        React.createElement("button", { style: { ...styles.btnGold, marginTop: 24 }, onClick: archiveWeek },
            "\uD83C\uDFC5 \u0627\u0639\u062A\u0645\u0627\u062F ",
            (winner === null || winner === void 0 ? void 0 : winner.name) || "الفائز",
            " \u0628\u0637\u0644 \u0627\u0644\u0623\u0633\u0628\u0648\u0639 \u0648\u062D\u0641\u0638 \u0627\u0644\u0646\u062A\u064A\u062C\u0629 \u0641\u064A \u0627\u0644\u062F\u0648\u0631\u064A"),
        React.createElement("button", { style: styles.btnOutline, onClick: resetGame }, "\uD83D\uDD01 \u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0644\u0639\u0628 \u0628\u0646\u0641\u0633 \u0627\u0644\u0645\u062A\u0633\u0627\u0628\u0642\u064A\u0646 \u0628\u062F\u0648\u0646 \u062D\u0641\u0638"),
        React.createElement("button", { style: styles.linkBtn, onClick: backToSetup }, "\u2699 \u0627\u0644\u0639\u0648\u062F\u0629 \u0625\u0644\u0649 \u0627\u0644\u0625\u0639\u062F\u0627\u062F")));
}
/* ------------------------------------------------------------------ */
/*  شاشة الدوري الأسبوعي                                               */
/* ------------------------------------------------------------------ */
function LeagueScreen({ seasonTotals, weekHistory, resetLeague, backToSetup }) {
    var _a;
    const seasonRanked = Object.entries(seasonTotals)
        .map(([name, score]) => ({ name, score }))
        .sort((a, b) => b.score - a.score);
    const maxSeasonScore = Math.max(1, ...seasonRanked.map((r) => r.score));
    const latestChampion = (_a = weekHistory[0]) === null || _a === void 0 ? void 0 : _a.champion;
    const confirmReset = () => {
        if (window.confirm("هل تريد تصفير الدوري بالكامل؟ سيتم حذف كل الأسابيع والنقاط المتراكمة.")) {
            resetLeague();
        }
    };
    return (React.createElement("div", { style: styles.screen },
        React.createElement("header", { style: styles.header },
            React.createElement("img", { src: LOGO_DATA_URI, alt: "\u062E\u0627\u062F\u0645 \u0627\u0644\u0642\u0631\u0622\u0646", style: { ...styles.logoImg, width: 90, margin: "0 auto" } }),
            React.createElement("h1", { style: styles.title }, "\u0627\u0644\u062F\u0648\u0631\u064A \u0627\u0644\u0623\u0633\u0628\u0648\u0639\u064A"),
            latestChampion && React.createElement("p", { style: styles.subtitle },
                "\uD83C\uDFC5 \u0628\u0637\u0644 \u0622\u062E\u0631 \u0623\u0633\u0628\u0648\u0639: ",
                latestChampion),
            weekHistory.length > 0 && (React.createElement("button", { style: { ...styles.btnGold, marginTop: 12 }, onClick: () => downloadMvpCard(weekHistory[0], `الأسبوع ${weekHistory.length}`) }, "\uD83D\uDCE5 \u062A\u062D\u0645\u064A\u0644 \u0628\u0637\u0627\u0642\u0629 \u0627\u0644\u0628\u0637\u0644 \u0644\u0625\u0631\u0633\u0627\u0644\u0647\u0627 \u0644\u0623\u0648\u0644\u064A\u0627\u0621 \u0627\u0644\u0623\u0645\u0648\u0631"))),
        React.createElement("section", { style: styles.card },
            React.createElement("h2", { style: styles.cardTitle }, "\uD83D\uDCCA \u0627\u0644\u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0639\u0627\u0645 \u0627\u0644\u062A\u0631\u0627\u0643\u0645\u064A"),
            seasonRanked.length === 0 && (React.createElement("p", { style: styles.hintSmall }, "\u0644\u0633\u0647 \u0645\u0641\u064A\u0634 \u0623\u0633\u0627\u0628\u064A\u0639 \u0645\u062D\u0641\u0648\u0638\u0629. \u0627\u0644\u0639\u0628 \u0645\u0633\u0627\u0628\u0642\u0629 \u0648\u0633\u062C\u0651\u0644\u0647\u0627 \u0643\u0623\u0648\u0644 \u0623\u0633\u0628\u0648\u0639 \u0641\u064A \u0627\u0644\u062F\u0648\u0631\u064A!")),
            seasonRanked.map((c, i) => (React.createElement("div", { key: c.name, style: styles.scoreRow },
                React.createElement("div", { style: styles.scoreRank }, i === 0 ? "👑" : i + 1),
                React.createElement("div", { style: { ...styles.avatarSmall, background: AVATAR_COLORS[i % AVATAR_COLORS.length] } }, c.name[0]),
                React.createElement("div", { style: styles.scoreBarTrack },
                    React.createElement("div", { style: { ...styles.scoreBarFill, width: `${Math.max(6, (c.score / maxSeasonScore) * 100)}%` } }),
                    React.createElement("span", { style: styles.scoreBarLabel }, c.name)),
                React.createElement("div", { style: styles.scoreNum }, c.score))))),
        weekHistory.length > 0 && (React.createElement("section", { style: styles.card },
            React.createElement("h2", { style: styles.cardTitle }, "\uD83D\uDCC5 \u0633\u062C\u0644 \u0627\u0644\u0623\u0628\u0637\u0627\u0644"),
            weekHistory.map((w, idx) => (React.createElement("div", { key: w.id, style: styles.weekRow },
                React.createElement("div", { style: styles.weekBadge },
                    "\u0627\u0644\u0623\u0633\u0628\u0648\u0639 ",
                    weekHistory.length - idx),
                React.createElement("div", { style: styles.weekChampion },
                    "\uD83C\uDFC5 ",
                    w.champion),
                React.createElement("div", { style: styles.weekDate }, new Date(w.date).toLocaleDateString("ar-EG", { day: "numeric", month: "short" })),
                React.createElement("button", { style: styles.weekCardBtn, onClick: () => downloadMvpCard(w, `الأسبوع ${weekHistory.length - idx}`), title: "\u062A\u062D\u0645\u064A\u0644 \u0628\u0637\u0627\u0642\u0629 \u0627\u0644\u0628\u0637\u0644" }, "\uD83D\uDDBC")))))),
        React.createElement("button", { style: styles.btnGold, onClick: backToSetup }, "+ \u0628\u062F\u0621 \u0623\u0633\u0628\u0648\u0639 \u062C\u062F\u064A\u062F"),
        weekHistory.length > 0 && (React.createElement("button", { style: { ...styles.btnOutline, borderColor: CORAL, color: CORAL }, onClick: confirmReset }, "\uD83D\uDDD1 \u062A\u0635\u0641\u064A\u0631 \u0627\u0644\u062F\u0648\u0631\u064A \u0628\u0627\u0644\u0643\u0627\u0645\u0644"))));
}
/* ------------------------------------------------------------------ */
/*  عناصر بصرية مساعدة                                                 */
/* ------------------------------------------------------------------ */
function StarIcon({ size = 60 }) {
    const s = size;
    return (React.createElement("div", { style: { position: "relative", width: s, height: s } },
        React.createElement("div", { style: {
                position: "absolute", inset: 0,
                background: "linear-gradient(135deg,#F0D27A,#D4A62A)",
                transform: "rotate(0deg)",
                borderRadius: 6,
                boxShadow: "0 4px 18px rgba(212,166,42,0.5)",
            } }),
        React.createElement("div", { style: {
                position: "absolute", inset: 0,
                background: "linear-gradient(135deg,#F0D27A,#D4A62A)",
                transform: "rotate(45deg)",
                borderRadius: 6,
            } }),
        React.createElement("div", { style: {
                position: "absolute", inset: s * 0.18,
                background: "#0B3B34",
                borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
            } })));
}
function Confetti() {
    const pieces = Array.from({ length: 26 });
    return (React.createElement("div", { style: styles.confettiWrap }, pieces.map((_, i) => (React.createElement("div", { key: i, style: {
            ...styles.confettiPiece,
            left: `${Math.random() * 100}%`,
            background: AVATAR_COLORS[i % AVATAR_COLORS.length],
            animationDelay: `${Math.random() * 0.4}s`,
            animationDuration: `${1.1 + Math.random() * 0.7}s`,
        } })))));
}
function PatternBg() {
    return React.createElement("div", { style: styles.patternBg });
}
function FontImport() {
    return (React.createElement("style", null, `
      @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800;900&family=Tajawal:wght@400;500;700&display=swap');
      * { box-sizing: border-box; }
      body { margin: 0; }
      button { cursor: pointer; font-family: inherit; border: none; }
      input, textarea, select { font-family: inherit; }
      ::-webkit-scrollbar { width: 6px; }
      ::-webkit-scrollbar-thumb { background: rgba(212,166,42,0.4); border-radius: 4px; }
      @keyframes fall {
        0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
        100% { transform: translateY(420px) rotate(360deg); opacity: 0; }
      }
      @keyframes flipIn {
        0% { transform: rotateX(90deg); opacity: 0; }
        100% { transform: rotateX(0deg); opacity: 1; }
      }
      @keyframes spin { to { transform: rotate(360deg); } }
      @keyframes pulseGlow {
        0%,100% { box-shadow: 0 4px 24px rgba(212,166,42,0.35); }
        50% { box-shadow: 0 4px 34px rgba(212,166,42,0.7); }
      }
      .flip-in { animation: flipIn 0.35s ease-out; transform-origin: top center; }
    `));
}
/* ------------------------------------------------------------------ */
/*  الأنماط (Design tokens)                                            */
/* ------------------------------------------------------------------ */
const GOLD = "#D4A62A";
const GOLD_LIGHT = "#E9C766";
const CREAM = "#FBF6E9";
const INK = "#16211D";
const BG = "#0B3B34";
const BG_ALT = "#0F4A41";
const CORAL = "#C1502E";
const TEAL = "#4C9A8C";
const styles = {
    app: {
        minHeight: "100vh",
        background: `radial-gradient(1200px 600px at 50% -10%, ${BG_ALT} 0%, ${BG} 60%)`,
        fontFamily: "Tajawal, sans-serif",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflowX: "hidden",
        paddingBottom: 24,
    },
    patternBg: {
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        opacity: 0.06,
        backgroundImage: "repeating-linear-gradient(45deg, transparent, transparent 38px, #D4A62A 38px, #D4A62A 40px), repeating-linear-gradient(-45deg, transparent, transparent 38px, #D4A62A 38px, #D4A62A 40px)",
    },
    screen: {
        position: "relative",
        zIndex: 1,
        maxWidth: 480,
        width: "100%",
        margin: "0 auto",
        padding: "20px 16px 8px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
    },
    header: { textAlign: "center", marginBottom: 4 },
    starMark: { display: "flex", justifyContent: "center", marginBottom: 8 },
    logoImg: { width: 110, height: "auto", filter: "drop-shadow(0 4px 14px rgba(0,0,0,0.35))" },
    title: {
        fontFamily: "Cairo, sans-serif",
        fontWeight: 900,
        fontSize: 26,
        color: GOLD_LIGHT,
        margin: 0,
        letterSpacing: 0.5,
    },
    subtitle: { color: "rgba(251,246,233,0.7)", fontSize: 14, marginTop: 4 },
    leagueEntryBtn: {
        marginTop: 12,
        background: "rgba(212,166,42,0.14)",
        border: `1.5px solid ${GOLD}`,
        color: GOLD_LIGHT,
        padding: "9px 18px",
        borderRadius: 30,
        fontFamily: "Cairo",
        fontWeight: 800,
        fontSize: 13,
    },
    seasonTeaser: { color: GOLD_LIGHT, fontSize: 12.5, marginTop: 8, fontFamily: "Cairo", fontWeight: 700 },
    weekRow: {
        display: "flex", alignItems: "center", gap: 10,
        padding: "8px 4px", borderBottom: "1px solid rgba(251,246,233,0.08)",
    },
    weekBadge: {
        background: "rgba(212,166,42,0.15)", color: GOLD_LIGHT,
        fontSize: 11, fontFamily: "Cairo", fontWeight: 800,
        padding: "3px 8px", borderRadius: 8, flexShrink: 0,
    },
    weekChampion: { flex: 1, color: CREAM, fontFamily: "Cairo", fontWeight: 700, fontSize: 13.5, textAlign: "right" },
    weekDate: { color: "rgba(251,246,233,0.45)", fontSize: 11 },
    weekCardBtn: {
        background: "rgba(212,166,42,0.15)", border: `1px solid rgba(212,166,42,0.3)`,
        borderRadius: 8, width: 28, height: 28, fontSize: 13, flexShrink: 0,
    },
    card: {
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(212,166,42,0.25)",
        borderRadius: 18,
        padding: 16,
        backdropFilter: "blur(4px)",
    },
    cardTitle: { fontFamily: "Cairo, sans-serif", color: CREAM, fontSize: 17, margin: "0 0 12px", fontWeight: 800 },
    contestantRow: { display: "flex", alignItems: "center", gap: 8, marginBottom: 10 },
    input: {
        flex: 1,
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(251,246,233,0.15)",
        borderRadius: 10,
        padding: "10px 12px",
        color: CREAM,
        fontSize: 14,
        outline: "none",
    },
    miniInput: {
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(251,246,233,0.15)",
        borderRadius: 8,
        padding: "6px 8px",
        color: CREAM,
        fontSize: 12,
        outline: "none",
        width: 92,
    },
    textarea: {
        width: "100%",
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(251,246,233,0.15)",
        borderRadius: 10,
        padding: "8px 12px",
        color: CREAM,
        fontSize: 13,
        outline: "none",
        resize: "vertical",
        minHeight: 40,
        marginTop: 8,
        fontFamily: "Tajawal",
    },
    avatarSmall: {
        width: 34, height: 34, borderRadius: "50%",
        display: "flex", alignItems: "center", justifyContent: "center",
        color: "#16211D", fontWeight: 800, fontFamily: "Cairo", fontSize: 14,
        flexShrink: 0,
    },
    iconBtnDanger: {
        background: "rgba(193,80,46,0.15)",
        color: CORAL,
        border: "1px solid rgba(193,80,46,0.4)",
        borderRadius: 8,
        width: 32, height: 32,
        fontSize: 13,
    },
    btnOutline: {
        width: "100%",
        background: "transparent",
        border: `1.5px dashed ${GOLD}`,
        color: GOLD_LIGHT,
        borderRadius: 12,
        padding: "10px 14px",
        fontSize: 14,
        fontFamily: "Cairo",
        fontWeight: 700,
        marginTop: 4,
    },
    btnGold: {
        width: "100%",
        background: `linear-gradient(135deg, ${GOLD_LIGHT}, ${GOLD})`,
        color: "#1B2420",
        borderRadius: 14,
        padding: "14px 16px",
        fontSize: 15,
        fontFamily: "Cairo",
        fontWeight: 800,
        boxShadow: "0 6px 20px rgba(212,166,42,0.35)",
    },
    rowBetween: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 },
    rowGap: { display: "flex", alignItems: "center", gap: 8 },
    roundToggle: { display: "flex", gap: 6, background: "rgba(255,255,255,0.05)", padding: 4, borderRadius: 10 },
    roundBtn: {
        background: "transparent", color: "rgba(251,246,233,0.6)",
        fontSize: 12, fontFamily: "Cairo", fontWeight: 700,
        padding: "6px 10px", borderRadius: 8,
    },
    roundBtnActive: { background: GOLD, color: "#1B2420" },
    qEditCard: {
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(251,246,233,0.1)",
        borderRadius: 12,
        padding: 10,
        marginBottom: 10,
    },
    topBar: { display: "flex", justifyContent: "space-between", alignItems: "center" },
    linkBtn: { background: "transparent", color: "rgba(251,246,233,0.7)", fontSize: 13, fontFamily: "Cairo" },
    soundBtn: {
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(251,246,233,0.15)",
        borderRadius: 10,
        width: 34, height: 34,
        fontSize: 15,
        display: "flex", alignItems: "center", justifyContent: "center",
    },
    progressPill: {
        background: "rgba(212,166,42,0.15)", color: GOLD_LIGHT,
        padding: "6px 12px", borderRadius: 20, fontSize: 12, fontFamily: "Cairo", fontWeight: 700,
        border: "1px solid rgba(212,166,42,0.3)",
    },
    scoreboard: { display: "flex", flexDirection: "column", gap: 8 },
    scoreRow: { display: "flex", alignItems: "center", gap: 8 },
    scoreRank: { width: 22, textAlign: "center", fontSize: 15 },
    scoreBarTrack: {
        flex: 1, position: "relative", height: 26,
        background: "rgba(255,255,255,0.06)", borderRadius: 8, overflow: "hidden",
    },
    scoreBarFill: {
        position: "absolute", top: 0, bottom: 0, right: 0,
        background: `linear-gradient(90deg, ${GOLD}, ${GOLD_LIGHT})`,
        transition: "width 0.6s cubic-bezier(.2,.9,.3,1.2)",
        borderRadius: 8,
    },
    scoreBarLabel: {
        position: "absolute", inset: 0, display: "flex", alignItems: "center",
        paddingRight: 8, fontSize: 12.5, fontFamily: "Cairo", fontWeight: 700, color: "#16211D",
        textShadow: "0 1px 2px rgba(255,255,255,0.2)",
    },
    scoreNum: { width: 24, textAlign: "center", color: CREAM, fontFamily: "Cairo", fontWeight: 800, fontSize: 14 },
    drawArea: { display: "flex", flexDirection: "column", alignItems: "center", gap: 12, marginTop: 20 },
    starButton: {
        background: "transparent",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
        animation: "pulseGlow 2.4s ease-in-out infinite",
        borderRadius: "50%",
    },
    starButtonText: { fontFamily: "Cairo", color: GOLD_LIGHT, fontWeight: 800, fontSize: 16 },
    hintSmall: { color: "rgba(251,246,233,0.5)", fontSize: 13 },
    drawingWrap: { display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: 40 },
    spinner: {
        width: 44, height: 44, borderRadius: "50%",
        border: `4px solid rgba(212,166,42,0.2)`, borderTopColor: GOLD,
        animation: "spin 0.8s linear infinite",
    },
    qCard: {
        width: "100%",
        background: `linear-gradient(160deg, ${CREAM}, #F3E9CE)`,
        borderRadius: 20,
        padding: 20,
        boxShadow: "0 12px 34px rgba(0,0,0,0.35)",
        perspective: 800,
    },
    qBadgesRow: { display: "flex", gap: 8, marginBottom: 12 },
    categoryBadge: {
        background: "rgba(11,59,52,0.1)", color: BG_ALT,
        padding: "4px 10px", borderRadius: 20, fontSize: 12, fontFamily: "Cairo", fontWeight: 800,
    },
    typeBadgeSpeed: {
        background: "rgba(193,80,46,0.12)", color: CORAL,
        padding: "4px 10px", borderRadius: 20, fontSize: 12, fontFamily: "Cairo", fontWeight: 800,
    },
    typeBadgeShared: {
        background: "rgba(76,154,140,0.15)", color: "#2C6E62",
        padding: "4px 10px", borderRadius: 20, fontSize: 12, fontFamily: "Cairo", fontWeight: 800,
    },
    diffBadge: {
        padding: "4px 10px", borderRadius: 20, fontSize: 12, fontFamily: "Cairo", fontWeight: 800,
    },
    timerRow: { display: "flex", alignItems: "center", gap: 8, marginBottom: 14 },
    timerToggleBtn: {
        background: "rgba(11,59,52,0.08)", border: `1px solid rgba(11,59,52,0.15)`,
        borderRadius: 8, width: 30, height: 30, fontSize: 13, flexShrink: 0,
    },
    timerTrack: {
        flex: 1, height: 10, borderRadius: 6, background: "rgba(11,59,52,0.1)", overflow: "hidden",
    },
    timerFill: { height: "100%", transition: "width 1s linear, background 0.3s" },
    timerNum: { fontFamily: "Cairo", fontWeight: 800, fontSize: 13, width: 34, textAlign: "center" },
    qText: { fontFamily: "Cairo", fontWeight: 800, fontSize: 19, color: INK, lineHeight: 1.6, margin: "6px 0 16px" },
    targetBox: {
        background: "rgba(11,59,52,0.08)", border: `1.5px solid ${BG_ALT}`,
        color: BG_ALT, padding: "9px 12px", borderRadius: 10, fontSize: 13.5,
        fontFamily: "Cairo", fontWeight: 800, marginBottom: 12,
    },
    hintBox: {
        background: "rgba(212,166,42,0.15)", border: `1px dashed ${GOLD}`,
        color: "#7A5C10", padding: "8px 12px", borderRadius: 10, fontSize: 13, marginBottom: 14,
    },
    marksBox: {
        background: "rgba(11,59,52,0.05)", borderRadius: 12, padding: 10, marginBottom: 14,
    },
    markRow: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 },
    markName: { flex: 1, fontFamily: "Cairo", fontWeight: 700, fontSize: 14, color: INK, textAlign: "right" },
    markBtn: {
        background: "rgba(11,59,52,0.06)", border: "1px solid rgba(11,59,52,0.15)",
        borderRadius: 10, padding: "8px 12px", fontSize: 13, fontFamily: "Cairo", fontWeight: 700, color: INK,
    },
    markBtnCorrect: { background: "rgba(76,154,140,0.25)", border: `1.5px solid ${TEAL}`, color: "#1C4A42" },
    markBtnWrong: { background: "rgba(193,80,46,0.2)", border: `1.5px solid ${CORAL}`, color: "#7A2E15" },
    lifelinesRow: { display: "flex", gap: 8, marginBottom: 16 },
    lifelineBtn: {
        flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
        background: "rgba(11,59,52,0.06)", border: `1px solid rgba(11,59,52,0.15)`,
        borderRadius: 12, padding: "8px 4px", color: BG_ALT,
    },
    lifelineBtnUsed: { opacity: 0.3, filter: "grayscale(1)" },
    answerBox: {
        background: "rgba(76,154,140,0.15)", border: `1.5px solid ${TEAL}`,
        color: "#1C4A42", padding: "12px 14px", borderRadius: 12, fontSize: 15,
        fontFamily: "Cairo", fontWeight: 700, marginBottom: 14,
    },
    pickLabel: { color: "#4A4030", fontSize: 13, marginBottom: 10, fontFamily: "Cairo", fontWeight: 700 },
    avatarRow: { display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 },
    avatarBig: {
        display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
        width: 68, height: 68, borderRadius: 16, color: "#16211D",
        fontWeight: 900, fontFamily: "Cairo", fontSize: 18,
        justifyContent: "center", border: "3px solid transparent",
    },
    avatarSelected: { border: "3px solid #16211D", transform: "translateY(-3px)" },
    avatarName: { fontSize: 9, fontWeight: 700 },
    friendBanner: {
        position: "fixed", top: 12, left: "50%", transform: "translateX(-50%)",
        background: GOLD, color: "#16211D", padding: "10px 18px", borderRadius: 14,
        fontFamily: "Cairo", fontWeight: 800, fontSize: 13, zIndex: 50,
        boxShadow: "0 8px 22px rgba(0,0,0,0.35)", maxWidth: "90%", textAlign: "center",
    },
    confettiWrap: { position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden", zIndex: 40 },
    confettiPiece: {
        position: "absolute", top: 0, width: 8, height: 8, borderRadius: 2,
        animationName: "fall", animationTimingFunction: "ease-in", animationFillMode: "forwards",
    },
};
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(React.createElement(App, null));
