import React, { useEffect, useMemo, useState } from "react";

// LL LearnLanguage — Single-file React app
// Requirements covered:
// - Slogan: "Two languages — endless horizons! / Екі тіл — шексіз көкжиек!"
// - i18n (KK/EN) with runtime toggle, no TS
// - Header: logo (LL LearnLanguage), language switcher, Cabinet (profile), sections
// - Sections: Learn Kazakh, Learn English
// - Navigation: Welcome/Dashboard, Lessons, Games, Tests
// - Lessons: YouTube embeds per language
// - Games: Drag & Drop Match, Word Builder (unscramble)
// - Tests: MCQs; show answers; save results; allow retake
// - Profile/Cabinet: register student (Full name, Grade, Email), upload/change avatar; save in localStorage
// - Results & rating shown on Welcome; motivational messages
// - Clean code, React only

// ---------------- i18n ----------------
const DICT = {
  kk: {
    slogan: "Екі тіл — шексіз көкжиек!",
    logo: "LL  LearnLanguage",
    langKK: "ҚАЗ",
    langEN: "ENG",
    headerCabinet: "Кабинет",
    learnKZ: "Қазақ тілін үйрену",
    learnEN: "Ағылшын тілін үйрену",
    welcome: "LL LearnLanguage-ке қош келдіңіз!",
    startMsg:
      "Мұнда сабақтар, ойындар және тесттер арқылы қазақ және ағылшын тілдерін қызықты түрде меңгересіз.",
    navLessons: "Сабақтар",
    navGames: "Ойындар",
    navTests: "Тесттер",
    subject: "Пән",
    kazakh: "Қазақ тілі",
    english: "Ағылшын тілі",
    registerTitle: "Оқушы тіркеу",
    fullName: "Тегі, Аты (ФИО)",
    grade: "Сыныбы",
    email: "Электронды пошта",
    save: "Сақтау",
    edit: "Өзгерту",
    changePhoto: "Суретті өзгерту",
    profile: "Профиль",
    logout: "Шығу",
    lessonsIntro: "Төмендегі видеоларды қарап, негізгі ұғымдармен танысыңыз.",
    gamesIntro: "Төменде қызықты ойындар: сүйреп апарып сәйкестендір және сөз құрастыр.",
    testsIntro:
      "Бейне сабаққа қатысты сұрақтарға жауап беріңіз. Сынақ соңында дұрыс жауаптарды көресіз.",
    submit: "Жіберу",
    retry: "Қайта тапсыру",
    yourScore: "Сіздің ұпайыңыз",
    correctAnswers: "Дұрыс жауаптар",
    yourAnswers: "Сіздің жауаптарыңыз",
    resultsHistory: "Нәтижелер тарихы",
    points: "ұпай",
    watch: "Көру",
    watched: "Көрілді",
    matchGame: "Сәйкестендіру ойыны",
    builderGame: "Сөз құрастыру",
    start: "Бастау",
    reset: "Қайта бастау",
    dashboard: "Рейтинг және мотивация",
    totalPoints: "Жалпы ұпай",
    lastResults: "Соңғы нәтижелер",
    noResults: "Әзірге нәтижелер жоқ.",
    badgeStarter: "Бастаушы",
    badgeLearner: "Талпынысты оқушы",
    badgePro: "Тіл шебері!",
    motivationLow: "Керемет бастама! Әрі қарай жалғастырыңыз ✨",
    motivationMid: "Жақсы қарқын! Сен одан әрі мықты бола аласың 🚀",
    motivationHigh: "Деңгейің керемет! Басқаларға үлгі бол! 🏆",
  },
  en: {
    slogan: "Two languages — endless horizons!",
    logo: "LL  LearnLanguage",
    langKK: "KAZ",
    langEN: "ENG",
    headerCabinet: "Cabinet",
    learnKZ: "Learn Kazakh",
    learnEN: "Learn English",
    welcome: "Welcome to LL LearnLanguage!",
    startMsg:
      "Learn Kazakh and English through lessons, games, and tests in a fun way.",
    navLessons: "Lessons",
    navGames: "Games",
    navTests: "Tests",
    subject: "Subject",
    kazakh: "Kazakh",
    english: "English",
    registerTitle: "Student Registration",
    fullName: "Full Name",
    grade: "Grade",
    email: "Email",
    save: "Save",
    edit: "Edit",
    changePhoto: "Change photo",
    profile: "Profile",
    logout: "Log out",
    lessonsIntro: "Watch the videos below and learn the key concepts.",
    gamesIntro:
      "Play the matching and word builder games to practice vocabulary.",
    testsIntro:
      "Answer questions about the lessons. See correct answers at the end.",
    submit: "Submit",
    retry: "Retry",
    yourScore: "Your score",
    correctAnswers: "Correct answers",
    yourAnswers: "Your answers",
    resultsHistory: "Results history",
    points: "pts",
    watch: "Watch",
    watched: "Watched",
    matchGame: "Matching Game",
    builderGame: "Word Builder",
    start: "Start",
    reset: "Reset",
    dashboard: "Rating & Motivation",
    totalPoints: "Total points",
    lastResults: "Recent results",
    noResults: "No results yet.",
    badgeStarter: "Starter",
    badgeLearner: "Motivated Learner",
    badgePro: "Language Pro!",
    motivationLow: "Great start! Keep going ✨",
    motivationMid: "Nice pace! You can push further 🚀",
    motivationHigh: "Amazing level! Be a role model! 🏆",
  },
};

// ---------------- Utility: localStorage helpers ----------------
const LS_KEYS = {
  user: "ll_user",
  results: "ll_results", // array of {ts, type: 'test'|'game', subject:'kk'|'en', title, score, max}
  watched: "ll_watched", // map of videoId -> true
};

const loadLS = (k, fallback) => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};
const saveLS = (k, v) => localStorage.setItem(k, JSON.stringify(v));

// ---------------- Content ----------------
const YT = {
  kk: [
    { id: "0FfG3Hn6dXk", title: "Әліпби және дыбыстар" },
    { id: "mCwSRtO1F_Y", title: "Сәлемдесу мен танысу" },
    { id: "mAq5Qv1c2lE", title: "Сан есімдер негізі" },
  ],
  en: [
    { id: "HcGNqrAtsgg", title: "Alphabet & Sounds" },
    { id: "E7F1mOq2X2A", title: "Greetings and Introductions" },
    { id: "Vn2v6ajA7U0", title: "Numbers Basics" },
  ],
};

// Sample tests per subject
const TESTS = {
  kk: [
    {
      id: "kk1",
      title: "Сәлемдесу тесті",
      questions: [
        {
          q: "\"Сәлем\" сөзінің баламасы",
          options: ["Hello", "Goodbye", "Thanks", "Please"],
          a: 0,
        },
        {
          q: "Сан есім қайсы?",
          options: ["Кітап", "Бес", "Жылдам", "Сұлу"],
          a: 1,
        },
      ],
    },
  ],
  en: [
    {
      id: "en1",
      title: "Greetings Quiz",
      questions: [
        {
          q: "What is the basic greeting?",
          options: ["Hello", "Bye", "Thanks", "Sorry"],
          a: 0,
        },
        {
          q: "Select a number:",
          options: ["apple", "five", "fast", "pretty"],
          a: 1,
        },
      ],
    },
  ],
};

// Games content
const MATCH_PAIRS = {
  kk: [
    { left: "Сәлем", right: "Hello" },
    { left: "Рақмет", right: "Thanks" },
    { left: "Сан", right: "Number" },
  ],
  en: [
    { left: "Kazakh", right: "Қазақ тілі" },
    { left: "Hello", right: "Сәлем" },
    { left: "Number", right: "Сан" },
  ],
};

const BUILDER_WORDS = {
  kk: [
    { word: "СӘЛЕМ" },
    { word: "САН" },
  ],
  en: [
    { word: "HELLO" },
    { word: "FIVE" },
  ],
};

// ---------------- Components ----------------
function Header({ t, lang, setLang, currentSubject, setSubject, onOpenCabinet }) {
  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
        <div className="flex items-center gap-2 font-bold text-xl select-none">
          <span className="rounded-2xl px-3 py-1 bg-indigo-600 text-white">LL</span>
          <span>LearnLanguage</span>
        </div>
        <div className="ml-4 hidden sm:flex items-center gap-2 text-sm">
          <span className="text-gray-500">{t.slogan}</span>
        </div>
        <nav className="ml-auto flex items-center gap-2">
          <button
            className={`px-3 py-1 rounded-full border ${
              currentSubject === "kk" ? "bg-indigo-600 text-white" : "hover:bg-gray-100"
            }`}
            onClick={() => setSubject("kk")}
          >
            {t.learnKZ}
          </button>
          <button
            className={`px-3 py-1 rounded-full border ${
              currentSubject === "en" ? "bg-indigo-600 text-white" : "hover:bg-gray-100"
            }`}
            onClick={() => setSubject("en")}
          >
            {t.learnEN}
          </button>
          <div className="h-6 w-px bg-gray-200 mx-2" />
          <div className="flex rounded-full border overflow-hidden">
            <button
              className={`px-3 py-1 ${lang === "kk" ? "bg-gray-900 text-white" : "hover:bg-gray-100"}`}
              onClick={() => setLang("kk")}
            >
              {t.langKK}
            </button>
            <button
              className={`px-3 py-1 ${lang === "en" ? "bg-gray-900 text-white" : "hover:bg-gray-100"}`}
              onClick={() => setLang("en")}
            >
              {t.langEN}
            </button>
          </div>
          <button
            onClick={onOpenCabinet}
            className="ml-2 px-3 py-1 rounded-full border hover:bg-gray-100"
          >
            {t.headerCabinet}
          </button>
        </nav>
      </div>
    </header>
  );
}

function RegistrationModal({ t, onClose, onSave, defaultValues }) {
  const [form, setForm] = useState(
    defaultValues || { fullName: "", grade: "", email: "" }
  );
  const [avatar, setAvatar] = useState(defaultValues?.avatar || "");

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[100]">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="rounded-2xl px-3 py-1 bg-indigo-600 text-white font-bold">LL</div>
          <h2 className="text-xl font-semibold">{t.registerTitle}</h2>
        </div>
        <div className="flex gap-4">
          <div className="w-28 h-28 rounded-2xl overflow-hidden bg-gray-100 flex items-center justify-center">
            {avatar ? (
              <img src={avatar} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-gray-400">IMG</span>
            )}
          </div>
          <div className="flex-1 grid grid-cols-1 gap-3">
            <label className="text-sm">
              {t.fullName}
              <input
                className="mt-1 w-full border rounded-xl px-3 py-2"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder={t.fullName}
              />
            </label>
            <label className="text-sm">
              {t.grade}
              <input
                className="mt-1 w-full border rounded-xl px-3 py-2"
                value={form.grade}
                onChange={(e) => setForm({ ...form, grade: e.target.value })}
                placeholder="7A, 9B..."
              />
            </label>
            <label className="text-sm">
              {t.email}
              <input
                className="mt-1 w-full border rounded-xl px-3 py-2"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@mail.com"
              />
            </label>
          </div>
        </div>
        <div className="flex items-center justify-between mt-4">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="file" accept="image/*" onChange={handleFile} />
            <span className="px-2 py-1 rounded-full bg-gray-100">{t.changePhoto}</span>
          </label>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-3 py-2 rounded-xl border">
              ✖
            </button>
            <button
              onClick={() => onSave({ ...form, avatar })}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white"
            >
              {t.save}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function WelcomeCard({ t, results }) {
  const total = results.reduce((s, r) => s + (r.score || 0), 0);
  let badge = t.badgeStarter;
  let motivation = t.motivationLow;
  if (total >= 20 && total < 50) {
    badge = t.badgeLearner;
    motivation = t.motivationMid;
  } else if (total >= 50) {
    badge = t.badgePro;
    motivation = t.motivationHigh;
  }
  return (
    <div className="rounded-2xl p-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow">
      <h2 className="text-2xl font-bold mb-1">{t.welcome}</h2>
      <p className="opacity-90 mb-3">{t.startMsg}</p>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="px-3 py-1 rounded-full bg-white/20">{t.totalPoints}: {total}</span>
        <span className="px-3 py-1 rounded-full bg-white/20">🏅 {badge}</span>
        <span className="px-3 py-1 rounded-full bg-white/20">{motivation}</span>
      </div>
    </div>
  );
}

function Lessons({ t, subject, watchedMap, setWatchedMap }) {
  const vids = YT[subject];
  const toggleWatch = (id) => {
    const next = { ...watchedMap, [id]: !watchedMap[id] };
    setWatchedMap(next);
    saveLS(LS_KEYS.watched, next);
  };
  return (
    <div className="grid md:grid-cols-2 gap-5">
      <p className="md:col-span-2 text-gray-600">{t.lessonsIntro}</p>
      {vids.map((v) => (
        <div key={v.id} className="rounded-2xl overflow-hidden border shadow-sm">
          <div className="aspect-video bg-black">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${v.id}`}
              title={v.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <div className="p-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{v.title}</div>
            </div>
            <button
              onClick={() => toggleWatch(v.id)}
              className={`text-sm px-3 py-1 rounded-full border ${
                watchedMap[v.id] ? "bg-green-600 text-white" : "hover:bg-gray-100"
              }`}
            >
              {watchedMap[v.id] ? t.watched : t.watch}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function MatchGame({ t, subject, onFinish }) {
  const pairs = useMemo(() => MATCH_PAIRS[subject], [subject]);
  const [left, setLeft] = useState([]);
  const [right, setRight] = useState([]);
  const [links, setLinks] = useState({}); // left->right
  const [done, setDone] = useState(false);

  useEffect(() => {
    const L = [...pairs.map((p, i) => ({ key: `L${i}`, text: p.left }))];
    const R = [...pairs.map((p, i) => ({ key: `R${i}`, text: p.right }))];
    // Shuffle right
    for (let i = R.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [R[i], R[j]] = [R[j], R[i]];
    }
    setLeft(L);
    setRight(R);
    setLinks({});
    setDone(false);
  }, [pairs]);

  const onDrop = (lkey, rkey) => {
    const next = { ...links, [lkey]: rkey };
    setLinks(next);
  };

  const check = () => {
    let score = 0;
    pairs.forEach((p, i) => {
      const l = `L${i}`;
      const rExpected = `R${pairs.findIndex((q) => q.right === p.right)}`; // by index
      const rChosen = links[l];
      const rightItem = right.find((x) => x.key === rChosen);
      if (rightItem && rightItem.text === p.right) score += 10;
    });
    setDone(true);
    onFinish(score, pairs.length * 10);
  };

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div>
        <h4 className="font-semibold mb-2">{t.matchGame}</h4>
        <div className="space-y-2">
          {left.map((L) => (
            <div
              key={L.key}
              className="p-3 rounded-xl border bg-white"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                const rkey = e.dataTransfer.getData("text/plain");
                onDrop(L.key, rkey);
              }}
            >
              <div className="flex items-center justify-between">
                <span>{L.text}</span>
                <span className="text-xs text-gray-500">→ {links[L.key] || "?"}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-semibold mb-2">Options</h4>
        <div className="flex flex-wrap gap-2">
          {right.map((R) => (
            <div
              key={R.key}
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", R.key)}
              className="px-3 py-2 rounded-full border bg-gray-50 cursor-move select-none"
            >
              {R.text}
            </div>
          ))}
        </div>
        <button onClick={check} className="mt-3 px-4 py-2 rounded-xl bg-indigo-600 text-white">
          {t.submit}
        </button>
        {done && <div className="text-sm text-green-700 mt-2">✔</div>}
      </div>
    </div>
  );
}

function WordBuilder({ t, subject, onFinish }) {
  const [idx, setIdx] = useState(0);
  const [letters, setLetters] = useState([]);
  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState(0);

  useEffect(() => {
    const target = BUILDER_WORDS[subject][idx]?.word || "";
    const arr = target.split("");
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setLetters(arr);
    setAnswer("");
  }, [subject, idx]);

  const pick = (ch) => setAnswer((s) => s + ch);
  const back = () => setAnswer((s) => s.slice(0, -1));

  const check = () => {
    const target = BUILDER_WORDS[subject][idx].word;
    let plus = 0;
    if (answer.toUpperCase() === target) plus = 10;
    setScore((s) => s + plus);
    if (idx + 1 < BUILDER_WORDS[subject].length) setIdx(idx + 1);
    else onFinish(score + plus, BUILDER_WORDS[subject].length * 10);
  };

  const targetLen = BUILDER_WORDS[subject][idx]?.word.length || 0;

  return (
    <div className="rounded-2xl border p-4">
      <h4 className="font-semibold mb-2">{t.builderGame}</h4>
      <div className="mb-3 flex flex-wrap gap-2">
        {letters.map((ch, i) => (
          <button key={i} className="px-3 py-2 rounded-xl border" onClick={() => pick(ch)}>
            {ch}
          </button>
        ))}
      </div>
      <div className="mb-3">
        <div className="font-mono text-lg tracking-widest min-h-8">{answer}</div>
        <div className="text-sm text-gray-500">{answer.length}/{targetLen}</div>
      </div>
      <div className="flex gap-2">
        <button onClick={back} className="px-3 py-2 rounded-xl border">
          ⌫
        </button>
        <button onClick={check} className="px-4 py-2 rounded-xl bg-indigo-600 text-white">
          {t.submit}
        </button>
      </div>
    </div>
  );
}

function Tests({ t, subject, onFinish, results }) {
  const [picked, setPicked] = useState({});
  const [done, setDone] = useState(false);
  const quiz = TESTS[subject][0];
  const max = quiz.questions.length * 10;

  const submit = () => {
    let score = 0;
    quiz.questions.forEach((q, i) => {
      if (picked[i] === q.a) score += 10;
    });
    setDone(true);
    onFinish(score, max, quiz.title, quiz);
  };

  const reset = () => {
    setPicked({});
    setDone(false);
  };

  const last = [...results].reverse().find((r) => r.type === "test" && r.subject === subject);

  return (
    <div className="space-y-4">
      <p className="text-gray-600">{t.testsIntro}</p>
      <div className="rounded-2xl border p-4 shadow-sm">
        <h4 className="font-semibold mb-3">{quiz.title}</h4>
        {quiz.questions.map((q, qi) => (
          <div key={qi} className="mb-3">
            <div className="font-medium">{qi + 1}. {q.q}</div>
            <div className="mt-1 grid sm:grid-cols-2 gap-2">
              {q.options.map((op, oi) => (
                <label key={oi} className={`flex items-center gap-2 p-2 rounded-xl border ${
                    picked[qi] === oi ? "bg-indigo-50 border-indigo-300" : ""
                  }`}>
                  <input
                    type="radio"
                    name={`q${qi}`}
                    checked={picked[qi] === oi}
                    onChange={() => setPicked({ ...picked, [qi]: oi })}
                  />
                  <span>{op}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
        <div className="flex gap-2">
          <button onClick={submit} className="px-4 py-2 rounded-xl bg-indigo-600 text-white">
            {t.submit}
          </button>
          {done && (
            <button onClick={reset} className="px-4 py-2 rounded-xl border">
              {t.retry}
            </button>
          )}
        </div>
      </div>

      {done && (
        <div className="rounded-2xl border p-4">
          <div className="font-semibold mb-2">{t.yourScore}: {quiz.questions.reduce((acc, _, i) => acc + (picked[i] === quiz.questions[i].a ? 10 : 0), 0)} / {max}</div>
          <div className="grid md:grid-cols-2 gap-3 text-sm">
            <div>
              <div className="font-semibold mb-1">{t.correctAnswers}</div>
              {quiz.questions.map((q, i) => (
                <div key={i} className="p-2 rounded-xl bg-green-50 border">
                  {i + 1}. {q.options[q.a]}
                </div>
              ))}
            </div>
            <div>
              <div className="font-semibold mb-1">{t.yourAnswers}</div>
              {quiz.questions.map((q, i) => (
                <div key={i} className={`p-2 rounded-xl border ${picked[i] === q.a ? "bg-green-50" : "bg-red-50"}`}>
                  {i + 1}. {picked[i] != null ? q.options[picked[i]] : "—"}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border p-4">
        <div className="font-semibold mb-2">{t.resultsHistory}</div>
        {last ? (
          <div className="text-sm">{new Date(last.ts).toLocaleString()} — {last.title}: {last.score}/{last.max} {t.points}</div>
        ) : (
          <div className="text-sm text-gray-500">{t.noResults}</div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState(() => loadLS("ll_lang", "kk"));
  const t = DICT[lang];
  const [subject, setSubject] = useState("kk");
  const [user, setUser] = useState(() => loadLS(LS_KEYS.user, null));
  const [showReg, setShowReg] = useState(!user);
  const [results, setResults] = useState(() => loadLS(LS_KEYS.results, []));
  const [watchedMap, setWatchedMap] = useState(() => loadLS(LS_KEYS.watched, {}));
  const [activeTab, setActiveTab] = useState("welcome"); // welcome | lessons | games | tests

  useEffect(() => saveLS("ll_lang", lang), [lang]);

  const saveUser = (u) => {
    setUser(u);
    saveLS(LS_KEYS.user, u);
    setShowReg(false);
  };

  const addResult = (r) => {
    const next = [...results, { ts: Date.now(), ...r }];
    setResults(next);
    saveLS(LS_KEYS.results, next);
  };

  const onGameFinish = (score, max, title) => {
    addResult({ type: "game", subject, title, score, max });
    alert(`${t.yourScore}: ${score}/${max}`);
  };

  const onTestFinish = (score, max, title) => {
    addResult({ type: "test", subject, title, score, max });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(LS_KEYS.user);
    setShowReg(true);
  };

  const totalPoints = results.reduce((s, r) => s + (r.score || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white text-gray-900">
      <Header
        t={t}
        lang={lang}
        setLang={setLang}
        currentSubject={subject}
        setSubject={setSubject}
        onOpenCabinet={() => setShowReg(true)}
      />

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Slogan Banner */}
        <div className="rounded-2xl border bg-white p-4 flex flex-wrap items-center gap-3 shadow-sm">
          <div className="font-semibold">{t.logo}</div>
          <div className="h-6 w-px bg-gray-200" />
          <div className="text-sm text-gray-600">{DICT.kk.slogan} / {DICT.en.slogan}</div>
        </div>

        {/* Top Navigation */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab("welcome")}
            className={`px-3 py-2 rounded-xl border ${
              activeTab === "welcome" ? "bg-indigo-600 text-white" : "hover:bg-gray-100"
            }`}
          >
            {t.welcome}
          </button>
          <button
            onClick={() => setActiveTab("lessons")}
            className={`px-3 py-2 rounded-xl border ${
              activeTab === "lessons" ? "bg-indigo-600 text-white" : "hover:bg-gray-100"
            }`}
          >
            {t.navLessons}
          </button>
          <button
            onClick={() => setActiveTab("games")}
            className={`px-3 py-2 rounded-xl border ${
              activeTab === "games" ? "bg-indigo-600 text-white" : "hover:bg-gray-100"
            }`}
          >
            {t.navGames}
          </button>
          <button
            onClick={() => setActiveTab("tests")}
            className={`px-3 py-2 rounded-xl border ${
              activeTab === "tests" ? "bg-indigo-600 text-white" : "hover:bg-gray-100"
            }`}
          >
            {t.navTests}
          </button>
        </div>

        {/* Panels */}
        {activeTab === "welcome" && (
          <div className="space-y-4">
            <WelcomeCard t={t} results={results} />
            <div className="grid md:grid-cols-3 gap-4">
              <div className="rounded-2xl border p-4 bg-white">
                <div className="text-sm text-gray-500">{t.dashboard}</div>
                <div className="text-3xl font-bold mt-1">{totalPoints}</div>
                <div className="text-xs text-gray-500">{t.totalPoints}</div>
              </div>
              <div className="rounded-2xl border p-4 bg-white">
                <div className="text-sm font-semibold mb-2">{t.lastResults}</div>
                <div className="space-y-2 text-sm max-h-40 overflow-auto">
                  {results.length ? (
                    [...results]
                      .reverse()
                      .slice(0, 6)
                      .map((r, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">{r.title}</div>
                            <div className="text-gray-500">
                              {new Date(r.ts).toLocaleDateString()} — {r.type} / {r.subject.toUpperCase()}
                            </div>
                          </div>
                          <div className="px-2 py-1 rounded-full bg-gray-100 text-xs">
                            {r.score}/{r.max}
                          </div>
                        </div>
                      ))
                  ) : (
                    <div className="text-gray-500">{t.noResults}</div>
                  )}
                </div>
              </div>
              <div className="rounded-2xl border p-4 bg-white">
                <div className="text-sm font-semibold mb-2">{t.profile}</div>
                {user ? (
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100">
                      {user.avatar ? (
                        <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">IMG</div>
                      )}
                    </div>
                    <div className="text-sm">
                      <div className="font-semibold">{user.fullName}</div>
                      <div className="text-gray-500">{user.grade} · {user.email}</div>
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-gray-500">—</div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "lessons" && (
          <Lessons t={t} subject={subject} watchedMap={watchedMap} setWatchedMap={setWatchedMap} />
        )}

        {activeTab === "games" && (
          <div className="grid lg:grid-cols-2 gap-6">
            <MatchGame
              t={t}
              subject={subject}
              onFinish={(score, max) => onGameFinish(score, max, `${t.matchGame}`)}
            />
            <WordBuilder
              t={t}
              subject={subject}
              onFinish={(score, max) => onGameFinish(score, max, `${t.builderGame}`)}
            />
          </div>
        )}

        {activeTab === "tests" && (
          <Tests
            t={t}
            subject={subject}
            onFinish={(score, max, title) => onTestFinish(score, max, title)}
            results={results}
          />
        )}
      </main>

      <footer className="border-t py-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} LL LearnLanguage · {DICT.kk.slogan} / {DICT.en.slogan}
      </footer>

      {showReg && (
        <RegistrationModal
          t={t}
          onClose={() => (user ? setShowReg(false) : null)}
          onSave={saveUser}
          defaultValues={user || undefined}
        />
      )}

      {/* Quick Cabinet actions when user exists */}
      {user && !showReg && (
        <div className="fixed bottom-4 right-4 flex gap-2">
          <button
            onClick={() => setShowReg(true)}
            className="px-3 py-2 rounded-xl border bg-white shadow"
          >
            {t.edit} {t.profile}
          </button>
          <button onClick={logout} className="px-3 py-2 rounded-xl border bg-white shadow">
            {t.logout}
          </button>
        </div>
      )}
    </div>
  );
}
