import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChefHat,
  ChevronDown,
  Clock,
  ExternalLink,
  Heart,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Users,
  Utensils
} from "lucide-react";

const colourThemes = {
  strawberry: { background: "#F5D5DC", dark: "#754A55" },
  peach: { background: "#F8DFCE", dark: "#79533F" },
  lemon: { background: "#F6EDC9", dark: "#71603C" },
  mint: { background: "#D8EADD", dark: "#456B52" },
  sky: { background: "#D8E7F4", dark: "#45627D" },
  lilac: { background: "#E5DDF1", dark: "#625174" },
  rose: { background: "#F0D8EA", dark: "#754D6D" },
  apple: { background: "#d1e8b7", dark: "#4f7229" }
};

function readCheckedIngredients(recipeId) {
  try {
    const saved = JSON.parse(
      localStorage.getItem(`recipe-checklist-${recipeId}`) || "[]"
    );
    return Array.isArray(saved)
      ? saved.filter(item => Number.isInteger(item))
      : [];
  } catch {
    return [];
  }
}

function parseQuantity(value) {
  if (value.includes("/")) {
    const mixed = value.trim().split(/\s+/);
    if (mixed.length === 2) {
      const [whole, fraction] = mixed;
      const [numerator, denominator] = fraction.split("/").map(Number);
      return Number(whole) + numerator / denominator;
    }

    const [numerator, denominator] = value.split("/").map(Number);
    return numerator / denominator;
  }
  return Number(value);
}

function formatQuantity(value) {
  const rounded = Math.round(value * 100) / 100;
  const whole = Math.floor(rounded);
  const decimal = Math.round((rounded - whole) * 100) / 100;
  const fractions = [
    [0.25, "1/4"],
    [0.33, "1/3"],
    [0.5, "1/2"],
    [0.67, "2/3"],
    [0.75, "3/4"]
  ];
  const fraction = fractions.find(
    ([decimalValue]) => Math.abs(decimalValue - decimal) < 0.02
  );

  if (fraction) return `${whole || ""}${whole ? " " : ""}${fraction[1]}`;
  return String(rounded);
}

function scaleIngredient(ingredient, multiplier) {
  if (multiplier === 1) return ingredient;

  const quantityPattern =
    /^(\d+\s+\d+\/\d+|\d+\/\d+|\d*\.?\d+)(?:\s*[-–]\s*(\d+\s+\d+\/\d+|\d+\/\d+|\d*\.?\d+))?/;
  return ingredient.replace(quantityPattern, (_, start, end) => {
    const scaledStart = formatQuantity(
      parseQuantity(start) * multiplier
    );
    if (!end) return scaledStart;
    return `${scaledStart}-${formatQuantity(parseQuantity(end) * multiplier)}`;
  });
}

function RecipeCard({
  recipe,
  index,
  isFavourite,
  onFavourite,
  onCook,
  surpriseRequest
}) {
  const [checkedIngredients, setCheckedIngredients] = useState(() =>
    readCheckedIngredients(recipe.id)
  );
  const [isExpanded, setIsExpanded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [servings, setServings] = useState(
    Number.isFinite(recipe.servings) ? recipe.servings : 0
  );
  const cardRef = useRef(null);
  const fullscreenButtonRef = useRef(null);
  const theme =
    colourThemes[recipe.colour] || colourThemes.strawberry;
  const canScale = Number.isFinite(recipe.servings);
  const servingMultiplier = canScale ? servings / recipe.servings : 1;

  useEffect(() => {
    try {
      localStorage.setItem(
        `recipe-checklist-${recipe.id}`,
        JSON.stringify(checkedIngredients)
      );
    } catch {
      // The checklist still works for this session if storage is blocked.
    }
  }, [checkedIngredients, recipe.id]);

  useEffect(() => {
    if (surpriseRequest?.id === recipe.id) {
      setIsExpanded(true);
    }
  }, [surpriseRequest, recipe.id]);

  useEffect(() => {
    if (!isFullscreen) return;

    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement;
    document.body.style.overflow = "hidden";
    fullscreenButtonRef.current?.focus();

    function handleDialogKey(event) {
      if (event.key === "Escape") {
        setIsFullscreen(false);
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = cardRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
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

    window.addEventListener("keydown", handleDialogKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleDialogKey);
      previouslyFocused?.focus();
    };
  }, [isFullscreen]);

  function toggleExpanded() {
    if (isFullscreen) {
      setIsFullscreen(false);
      return;
    }
    setIsExpanded(previous => !previous);
  }

  function toggleFullscreen() {
    if (!isFullscreen) setIsExpanded(true);
    setIsFullscreen(previous => !previous);
  }

  function toggleIngredient(ingredientIndex) {
    setCheckedIngredients(previous =>
      previous.includes(ingredientIndex)
        ? previous.filter(item => item !== ingredientIndex)
        : [...previous, ingredientIndex]
    );
  }

  const sourceUrl =
    recipe.source?.toLowerCase().startsWith("https://")
      ? (() => {
          try {
            return new URL(recipe.source);
          } catch {
            return null;
          }
        })()
      : null;
  const sourceLabel = sourceUrl
    ? sourceUrl.hostname.replace(/^www\./, "")
    : recipe.source;

  return (
    <article
      ref={cardRef}
      id={recipe.id}
      className={`recipe-card${isExpanded ? " recipe-card-expanded" : ""}${isFullscreen ? " recipe-card-fullscreen" : ""}`}
      role={isFullscreen ? "dialog" : undefined}
      aria-modal={isFullscreen ? "true" : undefined}
      aria-labelledby={`${recipe.id}-title`}
      style={{
        backgroundColor: theme.background,
        "--card-dark": theme.dark,
        "--card-rotation": `${(index % 3 - 1) * 0.35}deg`,
        zIndex: isFullscreen ? 900 : index + 1
      }}
    >
      <div className="binder" aria-hidden="true">
        {[1, 2, 3, 4].map(number => (
          <div className="binder-ring" key={number}>
            <span />
          </div>
        ))}
      </div>

      <div className="card-content">
        <div className="card-header">
          <div className="card-title-area">
            <h2 id={`${recipe.id}-title`}>{recipe.title}</h2>
            {recipe.tags?.length > 0 && (
              <div className="recipe-tags" aria-label="Recipe features">
                {recipe.tags.map(tag => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            )}
          </div>

          <div className="card-actions">
            <button
              className="expand-button"
              onClick={toggleExpanded}
              aria-label={
                isFullscreen || isExpanded
                  ? `Collapse ${recipe.title}`
                  : `Expand ${recipe.title}`
              }
              aria-expanded={isExpanded}
              aria-controls={`${recipe.id}-details`}
              title={isFullscreen ? "Exit full screen" : "Show recipe details"}
            >
              <ChevronDown size={21} />
            </button>
            <button
              ref={fullscreenButtonRef}
              className="fullscreen-button"
              onClick={toggleFullscreen}
              aria-label={
                isFullscreen
                  ? `Exit full screen for ${recipe.title}`
                  : `View ${recipe.title} full screen`
              }
              aria-pressed={isFullscreen}
              title={isFullscreen ? "Exit full screen" : "View full screen"}
            >
              {isFullscreen ? (
                <Minimize2 size={18} />
              ) : (
                <Maximize2 size={18} />
              )}
            </button>
            <button
              className="favourite-button"
              onClick={onFavourite}
              aria-label={
                isFavourite
                  ? `Remove ${recipe.title} from favourites`
                  : `Add ${recipe.title} to favourites`
              }
              aria-pressed={isFavourite}
              title={isFavourite ? "Remove from favourites" : "Add to favourites"}
            >
              <Heart
                size={22}
                fill={isFavourite ? theme.dark : "none"}
                color={theme.dark}
              />
            </button>
          </div>
        </div>

        <div className="recipe-meta">
          <div>
            <Clock size={16} aria-hidden="true" />
            <span>
              {recipe.time} mins
              {recipe.prepTime ? ` (${recipe.prepTime} prep)` : ""}
            </span>
          </div>
          <div>
            <Users size={16} aria-hidden="true" />
            <span>{recipe.servings} servings</span>
          </div>
          <div>
            <Utensils size={16} aria-hidden="true" />
            <span>{recipe.dish}</span>
          </div>
          {recipe.difficulty && (
            <span className="difficulty-label">{recipe.difficulty}</span>
          )}
        </div>

        {recipe.description && (
          <p className={`recipe-description${isExpanded ? "" : " collapsed-description"}`}>
            {recipe.description}
          </p>
        )}

        <div
          className="recipe-details"
          id={`${recipe.id}-details`}
          aria-hidden={!isExpanded}
          inert={isExpanded ? undefined : ""}
        >
          <div className="recipe-details-inner">
            <div className="card-divider" />
            <div className="recipe-body">
              <section className="ingredients-section">
                <div className="section-heading">
                  <h3>Ingredients</h3>
                  <span aria-live="polite">
                    {checkedIngredients.length}/{recipe.ingredients.length}
                  </span>
                </div>

                {canScale && (
                  <div className="serving-control" aria-label="Adjust servings">
                    <span>Servings</span>
                    <button
                      type="button"
                      onClick={() => setServings(value => Math.max(1, value - 1))}
                      disabled={servings <= 1}
                      aria-label="Reduce servings"
                    >
                      <Minus size={14} />
                    </button>
                    <output aria-live="polite">{servings}</output>
                    <button
                      type="button"
                      onClick={() => setServings(value => value + 1)}
                      aria-label="Increase servings"
                    >
                      <Plus size={14} />
                    </button>
                    {servings !== recipe.servings && (
                      <button
                        type="button"
                        className="reset-servings"
                        onClick={() => setServings(recipe.servings)}
                      >
                        Reset
                      </button>
                    )}
                  </div>
                )}

                <div className="ingredient-heading-row">
                  <p className="section-hint">Tick ingredients as you go</p>
                  {checkedIngredients.length > 0 && (
                    <button
                      type="button"
                      className="clear-checklist"
                      onClick={() => setCheckedIngredients([])}
                    >
                      Clear
                    </button>
                  )}
                </div>

                <ul className="ingredients-list">
                  {recipe.ingredients.map((ingredient, ingredientIndex) => {
                    const checked =
                      checkedIngredients.includes(ingredientIndex);
                    const displayedIngredient = scaleIngredient(
                      ingredient,
                      servingMultiplier
                    );
                    return (
                      <li
                        key={`${ingredient}-${ingredientIndex}`}
                        className={checked ? "checked" : ""}
                      >
                        <label>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleIngredient(ingredientIndex)}
                          />
                          <span className="ingredient-checkbox" aria-hidden="true">
                            {checked && <Check size={12} />}
                          </span>
                          <span>{displayedIngredient}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </section>

              <section className="instructions-section">
                <div className="section-heading">
                  <h3>Method</h3>
                  <span>{recipe.instructions.length} steps</span>
                </div>
                <p className="section-hint">Let&apos;s get cooking</p>
                <ol className="instructions-list">
                  {recipe.instructions.map((instruction, instructionIndex) => (
                    <li key={`${instruction}-${instructionIndex}`}>
                      <span className="step-number">
                        {String(instructionIndex + 1).padStart(2, "0")}
                      </span>
                      <span>{instruction}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <div className="card-footer">
              <div className="card-footer-details">
                {recipe.source && (
                  <span className="recipe-source">
                    Source:
                    {sourceUrl ? (
                      <a
                        href={sourceUrl.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`View original ${recipe.title} recipe from ${sourceLabel}`}
                      >
                        {sourceLabel}
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    ) : (
                      <span>{sourceLabel}</span>
                    )}
                  </span>
                )}
              </div>
              <button className="cook-button" onClick={onCook}>
                <ChefHat size={17} aria-hidden="true" />
                Cook this recipe
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default RecipeCard;
