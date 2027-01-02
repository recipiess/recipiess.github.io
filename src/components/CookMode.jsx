import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  Timer,
  X
} from "lucide-react";

function getStepSeconds(instruction) {
  const duration = instruction.match(
    /(\d+)(?:\s*[-–]\s*(\d+))?\s*(seconds?|minutes?|hours?)/i
  );
  if (!duration) return null;

  const value = Number(duration[2] || duration[1]);
  const unit = duration[3].toLowerCase();
  if (unit.startsWith("hour")) return value * 3600;
  if (unit.startsWith("minute")) return value * 60;
  return value;
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function CookMode({ recipe, onClose }) {
  const [showIngredients, setShowIngredients] = useState(true);
  const [step, setStep] = useState(0);
  const [timerSeconds, setTimerSeconds] = useState(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [wakeLock, setWakeLock] = useState(null);
  const [wakeLockError, setWakeLockError] = useState("");
  const closeButtonRef = useRef(null);
  const windowRef = useRef(null);
  const wakeLockRef = useRef(null);
  const totalSteps = recipe.instructions.length;
  const progress = ((step + 1) / totalSteps) * 100;
  const finished = step === totalSteps - 1;
  const suggestedSeconds = getStepSeconds(recipe.instructions[step] || "");

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKey(event) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (!showIngredients && event.key === "ArrowRight") {
        setStep(current => Math.min(current + 1, totalSteps - 1));
      }
      if (!showIngredients && event.key === "ArrowLeft") {
        setStep(current => Math.max(current - 1, 0));
      }

      if (event.key === "Tab") {
        const focusable = windowRef.current?.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
      previouslyFocused?.focus();
    };
  }, [totalSteps, onClose, showIngredients]);

  useEffect(
    () => () => {
      wakeLockRef.current?.release();
    },
    []
  );

  useEffect(() => {
    setTimerSeconds(suggestedSeconds);
    setTimerRunning(false);
  }, [step, suggestedSeconds, showIngredients]);

  useEffect(() => {
    if (!timerRunning || timerSeconds === null || timerSeconds <= 0) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setTimerSeconds(current => {
        if (current === null || current <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timerRunning, timerSeconds]);

  async function toggleWakeLock() {
    setWakeLockError("");
    try {
      if (wakeLock) {
        await wakeLock.release();
        wakeLockRef.current = null;
        setWakeLock(null);
        return;
      }

      if (!navigator.wakeLock) return;
      const nextWakeLock = await navigator.wakeLock.request("screen");
      nextWakeLock.addEventListener("release", () => setWakeLock(null), {
        once: true
      });
      wakeLockRef.current = nextWakeLock;
      setWakeLock(nextWakeLock);
    } catch (error) {
      setWakeLockError(
        error instanceof Error
          ? `Could not keep the screen awake: ${error.message}`
          : "Could not keep the screen awake."
      );
    }
  }

  return (
    <div className="cook-overlay">
      <section
        ref={windowRef}
        className="cook-window"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cook-title"
      >
        <div className="cook-topbar">
          <div className="cook-brand">
            <ChefHat size={23} aria-hidden="true" />
            <span>MY LITTLE COOKBOOK</span>
          </div>
          <div className="cook-topbar-actions">
            <button
              className="keep-awake-button"
              onClick={toggleWakeLock}
              disabled={!navigator.wakeLock}
              aria-pressed={Boolean(wakeLock)}
              title={
                navigator.wakeLock
                  ? "Keep the screen awake"
                  : "Screen wake lock is unavailable in this browser"
              }
            >
              {wakeLock ? (
                <Eye size={18} aria-hidden="true" />
              ) : (
                <EyeOff size={18} aria-hidden="true" />
              )}
              <span>{wakeLock ? "Screen awake" : "Keep awake"}</span>
            </button>
            <button
              ref={closeButtonRef}
              className="close-cook"
              onClick={onClose}
              aria-label="Close cook mode"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        <div className="cook-heading">
          <span className="cook-eyebrow">
            {showIngredients ? "BEFORE YOU BEGIN" : "NOW COOKING"}
          </span>
          <h1 id="cook-title">{recipe.title}</h1>
          <div className="cook-details">
            <span>
              <Clock size={16} aria-hidden="true" />
              {recipe.time} minutes
            </span>
            <span>
              {recipe.servings} servings
              {!showIngredients && ` · Step ${step + 1} of ${totalSteps}`}
            </span>
          </div>
          {wakeLockError && (
            <p className="wake-lock-error" role="alert">
              {wakeLockError}
            </p>
          )}
        </div>

        {showIngredients ? (
          <div className="cook-preflight">
            <div className="cook-preflight-heading">
              <h2>Gather your ingredients</h2>
              <span>{recipe.ingredients.length} items</span>
            </div>
            <ul>
              {recipe.ingredients.map((ingredient, index) => (
                <li key={`${ingredient}-${index}`}>
                  <Check size={15} aria-hidden="true" />
                  {ingredient}
                </li>
              ))}
            </ul>
            <button
              className="next-step start-cooking"
              onClick={() => setShowIngredients(false)}
            >
              Start cooking
              <ChevronRight size={20} />
            </button>
          </div>
        ) : (
          <>
            <div
              className="cook-progress"
              role="progressbar"
              aria-label="Recipe progress"
              aria-valuemin="1"
              aria-valuemax={totalSteps}
              aria-valuenow={step + 1}
            >
              <div
                className="cook-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="cook-step" aria-live="polite">
              <span className="big-step-number">
                {String(step + 1).padStart(2, "0")}
              </span>
              <p>{recipe.instructions[step]}</p>

              {suggestedSeconds && (
                <div className={`step-timer${timerSeconds === 0 ? " timer-finished" : ""}`}>
                  <Timer size={18} aria-hidden="true" />
                  <span aria-live="off">
                    {formatTime(timerSeconds ?? suggestedSeconds)}
                  </span>
                  <button
                    onClick={() => setTimerRunning(value => !value)}
                    disabled={timerSeconds === 0}
                    aria-label={timerRunning ? "Pause timer" : "Start timer"}
                  >
                    {timerRunning ? <Pause size={16} /> : <Play size={16} />}
                  </button>
                  <button
                    onClick={() => {
                      setTimerSeconds(suggestedSeconds);
                      setTimerRunning(false);
                    }}
                    aria-label="Reset timer"
                  >
                    <RotateCcw size={16} />
                  </button>
                </div>
              )}
            </div>

            <div className="cook-navigation">
              <button
                className="previous-step"
                onClick={() => setStep(step - 1)}
                disabled={step === 0}
              >
                <ChevronLeft size={20} />
                Previous
              </button>
              {finished ? (
                <button className="next-step" onClick={onClose}>
                  <Check size={18} />
                  Finish recipe
                </button>
              ) : (
                <button
                  className="next-step"
                  onClick={() => setStep(step + 1)}
                >
                  Next step
                  <ChevronRight size={20} />
                </button>
              )}
            </div>

            {finished && (
              <div className="finished-message">
                <ChefHat size={22} aria-hidden="true" />
                Lovely! You&apos;re on the final step.
              </div>
            )}
            <p className="keyboard-hint">
              Tip: You can use the left and right arrow keys to navigate.
            </p>
          </>
        )}
      </section>
    </div>
  );
}

export default CookMode;
