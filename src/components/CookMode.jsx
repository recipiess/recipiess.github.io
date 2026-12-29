import { useState, useEffect } from "react";

import {
  X,
  ChevronLeft,
  ChevronRight,
  ChefHat,
  Clock,
  RotateCcw
} from "lucide-react";

function CookMode({ recipe, onClose }) {

  const [step, setStep] = useState(0);

  const totalSteps = recipe.instructions.length;

  const progress = ((step + 1) / totalSteps) * 100;

  const finished = step === totalSteps - 1;

  useEffect(() => {
    function handleKey(e) {
      if (e.key === "ArrowRight") {
        setStep(current =>
          Math.min(current + 1, totalSteps - 1)
        );
      }

      if (e.key === "ArrowLeft") {
        setStep(current =>
          Math.max(current - 1, 0)
        );
      }

      if (e.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
    };
  }, [totalSteps, onClose]);

  return (

    <div className="cook-overlay">

      <div className="cook-window">

        {/* TOP BAR */}
        <div className="cook-topbar">

          <div className="cook-brand">
            <ChefHat size={23} />
            <span>THE LITTLE COOKBOOK</span>
          </div>

          <button
            className="close-cook"
            onClick={onClose}
          >
            <X size={22} />
          </button>

        </div>

        {/* RECIPE HEADER */}
        <div className="cook-heading">

          <span className="cook-eyebrow">
            NOW COOKING
          </span>

          <h1>{recipe.title}</h1>

          <div className="cook-details">
            <span>
              <Clock size={16} />
              {recipe.time} minutes
            </span>

            <span>
              Step {step + 1} of {totalSteps}
            </span>
          </div>

        </div>

        {/* PROGRESS */}
        <div className="cook-progress">

          <div
            className="cook-progress-fill"
            style={{ width: `${progress}%` }}
          />

        </div>

        {/* CURRENT INSTRUCTION */}
        <div className="cook-step">

          <span className="big-step-number">
            {String(step + 1).padStart(2, "0")}
          </span>

          <p>
            {recipe.instructions[step]}
          </p>

        </div>

        {/* NAVIGATION */}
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

            <button
              className="next-step"
              onClick={() => setStep(0)}
            >
              <RotateCcw size={18} />
              Start again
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
            <ChefHat size={22} />
            Lovely! You've completed this recipe.
          </div>
        )}

        <p className="keyboard-hint">
          Tip: You can use ← and → on your keyboard to navigate.
        </p>

      </div>

    </div>

  );
}

export default CookMode;