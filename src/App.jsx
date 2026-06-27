import { useEffect, useState } from "react";
import { collection, addDoc, getDocs } from "firebase/firestore";
import { db } from "./firebase";
import "./App.css";

const translations = {
  et: {
    title: "Korrutustabeli mäng",
    game: "Mäng",
    results: "Tulemused",
    settings: "Sätted",
    startGame: "Alusta mängu",
    endGame: "Lõpeta mäng",
    backHome: "Esilehele",
    goSettings: "Sätetesse",
    goResults: "Tulemused",
    language: "Keel",
    theme: "Teema",
    difficulty: "Keerukus",
    light: "Hele",
    dark: "Tume",
    correct: "Õiged vastused",
    score: "Punktid",
    enterName: "Sisesta nimi",
    saveResult: "Salvesta tulemused",
    name: "Nimi",
    time: "Aeg",
    noResults: "Tulemusi veel ei ole",
    gameFinished: "Mäng on lõppenud",
    chooseAnswer: "Vali õige vastus",
    loading: "Laen tulemusi..."
  },
  en: {
    title: "Multiplication Game",
    game: "Game",
    results: "Results",
    settings: "Settings",
    startGame: "Start game",
    endGame: "End game",
    backHome: "Home",
    goSettings: "Settings",
    goResults: "Results",
    language: "Language",
    theme: "Theme",
    difficulty: "Difficulty",
    light: "Light",
    dark: "Dark",
    correct: "Correct answers",
    score: "Score",
    enterName: "Enter name",
    saveResult: "Save results",
    name: "Name",
    time: "Time",
    noResults: "No results yet",
    gameFinished: "Game finished",
    chooseAnswer: "Choose the correct answer",
    loading: "Loading results..."
  },
  ru: {
    title: "Игра на таблицу умножения",
    game: "Игра",
    results: "Результаты",
    settings: "Настройки",
    startGame: "Начать игру",
    endGame: "Закончить игру",
    backHome: "На главную",
    goSettings: "В настройки",
    goResults: "Результаты",
    language: "Язык",
    theme: "Тема",
    difficulty: "Сложность",
    light: "Светлая",
    dark: "Темная",
    correct: "Правильные ответы",
    score: "Очки",
    enterName: "Введите имя",
    saveResult: "Сохранить результат",
    name: "Имя",
    time: "Время",
    noResults: "Результатов пока нет",
    gameFinished: "Игра окончена",
    chooseAnswer: "Выберите правильный ответ",
    loading: "Загрузка результатов..."
  }
};

function generateQuestion(difficulty) {
  const a = getRandomNumber(2, difficulty);
  const b = getRandomNumber(2, difficulty);
  const correctAnswer = a * b;

  const answers = generateAnswers(a, b, difficulty, correctAnswer);

  return {
    a,
    b,
    correctAnswer,
    answers
  };
}

function getRandomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateAnswers(a, b, difficulty, correctAnswer) {
  const answers = new Set();
  answers.add(correctAnswer);

  while (answers.size < 4) {
    const nearA = Math.max(2, Math.min(difficulty, a + getRandomNumber(-2, 2)));
    const nearB = Math.max(2, Math.min(difficulty, b + getRandomNumber(-2, 2)));
    const wrongAnswer = nearA * nearB;

    if (wrongAnswer !== correctAnswer) {
      answers.add(wrongAnswer);
    }
  }

  return Array.from(answers).sort(() => Math.random() - 0.5);
}

function App() {
  const [view, setView] = useState("home");
  const [language, setLanguage] = useState("et");
  const [theme, setTheme] = useState("light");
  const [difficulty, setDifficulty] = useState(10);

  const t = translations[language];

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  return (
    <div className={`app ${theme}`}>
      <div className="container">
        {view === "home" && (
          <HomePage
            t={t}
            onGame={() => setView("game")}
            onResults={() => setView("results")}
            onSettings={() => setView("settings")}
          />
        )}

        {view === "settings" && (
          <SettingsPage
            t={t}
            language={language}
            setLanguage={setLanguage}
            theme={theme}
            setTheme={setTheme}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            onHome={() => setView("home")}
            onGame={() => setView("game")}
          />
        )}

        {view === "game" && (
          <GamePage
            t={t}
            difficulty={difficulty}
            onHome={() => setView("home")}
            onSettings={() => setView("settings")}
            onResults={() => setView("results")}
          />
        )}

        {view === "results" && (
          <ResultsPage
            t={t}
            onHome={() => setView("home")}
            onGame={() => setView("game")}
          />
        )}
      </div>
    </div>
  );
}

function HomePage({ t, onGame, onResults, onSettings }) {
  return (
    <div className="card center">
      <h1>{t.title}</h1>

      <div className="menu">
        <button onClick={onGame}>{t.game}</button>
        <button onClick={onResults}>{t.results}</button>
        <button onClick={onSettings}>{t.settings}</button>
      </div>
    </div>
  );
}

function SettingsPage({
  t,
  language,
  setLanguage,
  theme,
  setTheme,
  difficulty,
  setDifficulty,
  onHome,
  onGame
}) {
  return (
    <div className="card">
      <h1>{t.settings}</h1>

      <label>{t.language}</label>
      <select value={language} onChange={(e) => setLanguage(e.target.value)}>
        <option value="et">Eesti</option>
        <option value="en">English</option>
        <option value="ru">Русский</option>
      </select>

      <label>{t.theme}</label>
      <select value={theme} onChange={(e) => setTheme(e.target.value)}>
        <option value="light">{t.light}</option>
        <option value="dark">{t.dark}</option>
      </select>

      <label>
        {t.difficulty}: {difficulty}
      </label>
      <input
        type="range"
        min="2"
        max="20"
        value={difficulty}
        onChange={(e) => setDifficulty(Number(e.target.value))}
      />

      <div className="row">
        <button onClick={onHome}>{t.backHome}</button>
        <button onClick={onGame}>{t.game}</button>
      </div>
    </div>
  );
}

function GamePage({ t, difficulty, onHome, onSettings, onResults }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [finishedData, setFinishedData] = useState(null);

  function startGame() {
    setFinishedData(null);
    setIsPlaying(true);
  }

  function finishGame(correctAnswers, score) {
    setIsPlaying(false);
    setFinishedData({
      correctAnswers,
      score
    });
  }

  return (
    <div className="card">
      {!isPlaying && !finishedData && (
        <div className="center">
          <h1>{t.game}</h1>
          <p>
            {t.difficulty}: <strong>{difficulty}</strong>
          </p>

          <button onClick={startGame}>{t.startGame}</button>

          <div className="row">
            <button onClick={onHome}>{t.backHome}</button>
            <button onClick={onSettings}>{t.goSettings}</button>
          </div>
        </div>
      )}

      {isPlaying && (
        <GameSession
          t={t}
          difficulty={difficulty}
          onFinish={finishGame}
          onHome={onHome}
          onSettings={onSettings}
        />
      )}

      {!isPlaying && finishedData && (
        <SaveResultPage
          t={t}
          difficulty={difficulty}
          correctAnswers={finishedData.correctAnswers}
          score={finishedData.score}
          onStartGame={startGame}
          onResults={onResults}
        />
      )}
    </div>
  );
}

function GameSession({ t, difficulty, onFinish, onHome, onSettings }) {
  const [timeLeft, setTimeLeft] = useState(60);
  const [question, setQuestion] = useState(() => generateQuestion(difficulty));
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isLocked, setIsLocked] = useState(false);

  const score = difficulty * correctAnswers;

  useEffect(() => {
    if (timeLeft <= 0) {
      onFinish(correctAnswers, score);
      return;
    }

    const timerId = setTimeout(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);

    return () => clearTimeout(timerId);
  }, [timeLeft, correctAnswers, score, onFinish]);

  function handleAnswer(answer) {
    if (isLocked) {
      return;
    }

    setSelectedAnswer(answer);
    setIsLocked(true);

    const isCorrect = answer === question.correctAnswer;

    if (isCorrect) {
      setCorrectAnswers((prev) => prev + 1);

      setTimeout(() => {
        setQuestion(generateQuestion(difficulty));
        setSelectedAnswer(null);
        setIsLocked(false);
      }, 1000);
    } else {
      setTimeout(() => {
        setQuestion(generateQuestion(difficulty));
        setSelectedAnswer(null);
        setIsLocked(false);
      }, 3000);
    }
  }

  function getButtonStatus(answer) {
    if (selectedAnswer === null) {
      return "";
    }

    if (answer === question.correctAnswer) {
      return "correct";
    }

    if (answer === selectedAnswer && answer !== question.correctAnswer) {
      return "wrong";
    }

    return "";
  }

  return (
    <div>
      <h1>{t.game}</h1>

      <div className="topPanel">
        <p>
          {t.time}: <strong>{timeLeft}</strong>
        </p>
        <p>
          {t.correct}: <strong>{correctAnswers}</strong>
        </p>
        <p>
          {t.score}: <strong>{score}</strong>
        </p>
      </div>

      <div className="timer">
        <div
          className="timerBar"
          style={{ width: `${(timeLeft / 60) * 100}%` }}
        ></div>
      </div>

      <div className="questionBox">
        <p>{t.chooseAnswer}</p>
        <h2>
          {question.a} × {question.b} = ?
        </h2>
      </div>

      <div className="answers">
        {question.answers.map((answer) => (
          <AnswerButton
            key={answer}
            answer={answer}
            status={getButtonStatus(answer)}
            disabled={isLocked}
            onClick={() => handleAnswer(answer)}
          />
        ))}
      </div>

      <div className="row">
        <button onClick={() => onFinish(correctAnswers, score)}>
          {t.endGame}
        </button>
        <button onClick={onHome}>{t.backHome}</button>
        <button onClick={onSettings}>{t.goSettings}</button>
      </div>
    </div>
  );
}

function AnswerButton({ answer, status, disabled, onClick }) {
  return (
    <button
      className={`answerButton ${status}`}
      disabled={disabled}
      onClick={onClick}
    >
      {answer}
    </button>
  );
}

function SaveResultPage({
  t,
  difficulty,
  correctAnswers,
  score,
  onStartGame,
  onResults
}) {
  const [name, setName] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const savedName = localStorage.getItem("playerName");

    if (savedName) {
      setName(savedName);
    }
  }, []);

  async function saveResult() {
    if (!name.trim()) {
      setMessage("Please enter your name");
      return;
    }

    const result = {
      name: name.trim(),
      difficulty,
      correctAnswers,
      score,
      createdAt: new Date().toISOString()
    };

    try {
      localStorage.setItem("playerName", name.trim());

      await addDoc(collection(db, "results"), result);

      setIsSaved(true);
      setMessage("Result saved");
    } catch (error) {
      console.error(error);
      setMessage("Error: result was not saved to database");
    }
  }

  return (
    <div className="center">
      <h1>{t.gameFinished}</h1>

      <p>
        {t.correct}: <strong>{correctAnswers}</strong>
      </p>
      <p>
        {t.score}: <strong>{score}</strong>
      </p>

      {!isSaved && (
        <>
          <label>{t.enterName}</label>
          <input
            type="text"
            value={name}
            placeholder={t.name}
            onChange={(e) => setName(e.target.value)}
          />

          <button onClick={saveResult}>{t.saveResult}</button>
        </>
      )}

      {isSaved && <button onClick={onResults}>{t.goResults}</button>}

      {message && <p className="message">{message}</p>}

      <button onClick={onStartGame}>{t.startGame}</button>
    </div>
  );
}

function ResultsPage({ t, onHome, onGame }) {
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  async function loadResults() {
    setIsLoading(true);

    try {
      const querySnapshot = await getDocs(collection(db, "results"));

      const loadedResults = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));

      loadedResults.sort((a, b) => b.score - a.score);

      setResults(loadedResults);
    } catch (error) {
      console.error(error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadResults();
  }, []);

  return (
    <div className="card">
      <h1>{t.results}</h1>

      {isLoading && <p>{t.loading}</p>}

      {!isLoading && results.length === 0 && <p>{t.noResults}</p>}

      {!isLoading && results.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>{t.name}</th>
              <th>{t.difficulty}</th>
              <th>{t.correct}</th>
              <th>{t.score}</th>
            </tr>
          </thead>

          <tbody>
            {results.map((result, index) => (
              <tr key={result.id}>
                <td>{index + 1}</td>
                <td>{result.name}</td>
                <td>{result.difficulty}</td>
                <td>{result.correctAnswers}</td>
                <td>{result.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="row">
        <button onClick={onHome}>{t.backHome}</button>
        <button onClick={onGame}>{t.game}</button>
      </div>
    </div>
  );
}

export default App;