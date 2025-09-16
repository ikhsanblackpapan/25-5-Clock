import { useState, useEffect, useRef } from "react";
import "./App.css";

function App() {
  const [breakLength, setBreakLength] = useState(5);
  const [sessionLength, setSessionLength] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isSession, setIsSession] = useState(true);
  const [timerLabel, setTimerLabel] = useState("Session");

  const timerRef = useRef(null);
  const audioRef = useRef(null);

  // format waktu mm:ss
  const formatTime = (count) => {
    let minutes = Math.floor(count / 60);
    let seconds = count % 60;
    return (
      (minutes < 10 ? "0" + minutes : minutes) +
      ":" +
      (seconds < 10 ? "0" + seconds : seconds)
    );
  };

  // START/STOP
  const toggleStartStop = () => {
    if (isRunning) {
      clearInterval(timerRef.current);
      setIsRunning(false);
    } else {
      setIsRunning(true);
    }
  };

  // RESET
  const handleReset = () => {
    clearInterval(timerRef.current);
    setBreakLength(5);
    setSessionLength(25);
    setTimeLeft(25 * 60);
    setIsRunning(false);
    setIsSession(true);
    setTimerLabel("Session");

    // reset audio
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
  };

  // Handle length change (break/session)
  const handleLengthChange = (count, type) => {
    if (isRunning) return;

    if (type === "session") {
      const newCount = sessionLength + count;
      if (newCount > 0 && newCount <= 60) {
        setSessionLength(newCount);
        if (isSession) setTimeLeft(newCount * 60);
      }
    } else {
      const newCount = breakLength + count;
      if (newCount > 0 && newCount <= 60) {
        setBreakLength(newCount);
        if (!isSession) setTimeLeft(newCount * 60);
      }
    }
  };

  // MAIN TIMER LOOP
  useEffect(() => {
    if (!isRunning) {
      clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === 0) {
          // play beep
          audioRef.current.currentTime = 0;
          audioRef.current.play();

          if (isSession) {
            setTimerLabel("Break");
            setIsSession(false);
            return breakLength * 60;
          } else {
            setTimerLabel("Session");
            setIsSession(true);
            return sessionLength * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [isRunning, isSession, breakLength, sessionLength]);

  return (
    <div className="app">
      <h1>25 + 5 Clock</h1>

      <div className="controls">
        <div>
          <h2 id="break-label">Break Length</h2>
          <button id="break-decrement" onClick={() => handleLengthChange(-1, "break")}>-</button>
          <span id="break-length">{breakLength}</span>
          <button id="break-increment" onClick={() => handleLengthChange(1, "break")}>+</button>
        </div>

        <div>
          <h2 id="session-label">Session Length</h2>
          <button id="session-decrement" onClick={() => handleLengthChange(-1, "session")}>-</button>
          <span id="session-length">{sessionLength}</span>
          <button id="session-increment" onClick={() => handleLengthChange(1, "session")}>+</button>
        </div>
      </div>

      <div className="timer">
        <h2 id="timer-label">{timerLabel}</h2>
        <div id="time-left">{formatTime(timeLeft)}</div>
      </div>

      <div className="buttons">
        <button id="start_stop" onClick={toggleStartStop}>
          {isRunning ? "Pause" : "Start"}
        </button>
        <button id="reset" onClick={handleReset}>Reset</button>
      </div>

      <audio
        id="beep"
        ref={audioRef}
        src="https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg"
        preload="auto"
      />
    </div>
  );
}

export default App;
