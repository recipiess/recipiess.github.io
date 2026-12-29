import { useState } from "react";

import {
  Clock,
  Users,
  Heart,
  ChefHat,
  Bookmark,
  Check,
  Utensils
} from "lucide-react";

const colourThemes = {
  strawberry: {
    background: "#F5D5DC",
    dark: "#754A55",
    accent: "#E8B5C2",
    border: "#E8BBC6"
  },

  peach: {
    background: "#F8DFCE",
    dark: "#79533F",
    accent: "#EEC3A5",
    border: "#EBCBB5"
  },

  butter: {
    background: "#F6EDC9",
    dark: "#71603C",
    accent: "#EADD9D",
    border: "#E9DFAF"
  },

  mint: {
    background: "#D8EADD",
    dark: "#456B52",
    accent: "#B7D6BF",
    border: "#C0D9C6"
  },

  sky: {
    background: "#D8E7F4",
    dark: "#45627D",
    accent: "#B8D1E6",
    border: "#C1D8EA"
  },

  lilac: {
    background: "#E5DDF1",
    dark: "#625174",
    accent: "#CCBCE0",
    border: "#D3C5E5"
  },

  rose: {
    background: "#F0D8EA",
    dark: "#754D6D",
    accent: "#DFBCD5",
    border: "#E7C8DF"
  },

  sage: {
    background: "#E0E5D2",
    dark: "#5B6748",
    accent: "#C7D1B3",
    border: "#D0D9BE"
  }
};

function RecipeCard({
  recipe,
  index,
  isFavourite,
  onFavourite,
  onCook
}) {
  const [checkedIngredients, setCheckedIngredients] = useState([]);

  const theme =
    colourThemes[recipe.colour] || colourThemes.strawberry;

  function toggleIngredient(index) {
    setCheckedIngredients(previous =>
      previous.includes(index)
        ? previous.filter(item => item !== index)
        : [...previous, index]
    );
  }

  return (
    <article
      id={recipe.id}
      className="recipe-card"
      style={{
        backgroundColor: theme.background,
        "--card-dark": theme.dark,
        "--card-accent": theme.accent,
        "--card-border": theme.border,
        "--card-rotation": `${(index % 3 - 1) * 0.35}deg`,
        zIndex: index + 1
      }}
    >

      {/* BINDER RINGS */}
      <div className="binder">

        {[1, 2, 3, 4].map(number => (
          <div className="binder-ring" key={number}>
            <span />
          </div>
        ))}

      </div>

      {/* CARD CONTENT */}
      <div className="card-content">

        {/* TITLE AREA */}
        <div className="card-header">

          <div className="card-title-area">

            <span className="dish-label">
              {recipe.dish}
            </span>

            <h2>{recipe.title}</h2>

            {recipe.description && (
              <p className="recipe-description">
                {recipe.description}
              </p>
            )}

          </div>

          <button
            className="favourite-button"
            onClick={onFavourite}
            aria-label="Toggle favourite"
          >
            <Heart
              size={22}
              fill={isFavourite ? theme.dark : "none"}
              color={theme.dark}
            />
          </button>

        </div>

        {/* RECIPE DETAILS */}
        <div className="recipe-meta">

          <div>
            <Clock size={16} />
            <span>{recipe.time} mins</span>
          </div>

          <div>
            <Users size={16} />
            <span>{recipe.servings} people</span>
          </div>

          <div>
            <Utensils size={16} />
            <span>{recipe.dish}</span>
          </div>

        </div>

        <div className="card-divider" />

        {/* TWO COLUMN RECIPE BODY */}
        <div className="recipe-body">

          {/* INGREDIENTS */}
          <section className="ingredients-section">

            <div className="section-heading">
              <h3>Ingredients</h3>
              <span>
                {checkedIngredients.length}/{recipe.ingredients.length}
              </span>
            </div>

            <p className="section-hint">
              Tick as you go
            </p>

            <ul className="ingredients-list">

              {recipe.ingredients.map((ingredient, i) => {

                const checked = checkedIngredients.includes(i);

                return (
                  <li
                    key={i}
                    className={checked ? "checked" : ""}
                    onClick={() => toggleIngredient(i)}
                  >

                    <span className="ingredient-checkbox">
                      {checked && <Check size={12} />}
                    </span>

                    <span>{ingredient}</span>

                  </li>
                );

              })}

            </ul>

          </section>

          {/* INSTRUCTIONS */}
          <section className="instructions-section">

            <div className="section-heading">
              <h3>Method</h3>
              <span>{recipe.instructions.length} steps</span>
            </div>

            <p className="section-hint">
              Let's get cooking
            </p>

            <ol className="instructions-list">

              {recipe.instructions.map((instruction, i) => (
                <li key={i}>
                  <span className="step-number">
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <span>{instruction}</span>
                </li>
              ))}

            </ol>

          </section>

        </div>

        {/* CARD FOOTER */}
        <div className="card-footer">

          <span className="card-footer-note">
            A little something from my kitchen ♡
          </span>

          <button
            className="cook-button"
            onClick={onCook}
          >
            <ChefHat size={17} />
            Cook this recipe
          </button>

        </div>

      </div>

    </article>
  );
}

export default RecipeCard;