import { useState, useMemo } from "react";
import {
  Search,
  SlidersHorizontal,
  Shuffle,
  Heart,
  BookOpen,
  ChefHat,
  X,
  ArrowUpDown
} from "lucide-react";

import RecipeCard from "./Components/RecipeCard";
import CookMode from "./components/CookMode";

// Automatically import every JSON file in recipes/
const recipeFiles = import.meta.glob(
  "./recipes/*.json",
  {
    eager: true,
    import: "default"
  }
);

const recipes = Object.values(recipeFiles);

const categories = [
  "all",
  "breakfast",
  "lunch",
  "dinner",
  "dessert",
  "snack"
];

function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [favouritesOnly, setFavouritesOnly] = useState(false);

  const [favourites, setFavourites] = useState(() => {
    return JSON.parse(
      localStorage.getItem("recipe-favourites") || "[]"
    );
  });

  const [cookRecipe, setCookRecipe] = useState(null);

  // Save favourites
  function toggleFavourite(id) {
    setFavourites(previous => {
      const updated = previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id];

      localStorage.setItem(
        "recipe-favourites",
        JSON.stringify(updated)
      );

      return updated;
    });
  }

  // Search, filter and sort
  const filteredRecipes = useMemo(() => {
    let result = [...recipes];

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter(recipe => {
        const ingredients = recipe.ingredients.join(" ");

        return (
          recipe.title.toLowerCase().includes(query) ||
          recipe.dish.toLowerCase().includes(query) ||
          recipe.description?.toLowerCase().includes(query) ||
          ingredients.toLowerCase().includes(query)
        );
      });
    }

    if (category !== "all") {
      result = result.filter(
        recipe => recipe.dish.toLowerCase() === category
      );
    }

    if (favouritesOnly) {
      result = result.filter(
        recipe => favourites.includes(recipe.id)
      );
    }

    if (sort === "az") {
      result.sort((a, b) =>
        a.title.localeCompare(b.title)
      );
    }

    if (sort === "time") {
      result.sort((a, b) => a.time - b.time);
    }

    if (sort === "time-desc") {
      result.sort((a, b) => b.time - a.time);
    }

    return result;
  }, [search, category, sort, favouritesOnly, favourites]);

  // Random recipe
  function randomRecipe() {
    if (!recipes.length) return;

    const random = recipes[
      Math.floor(Math.random() * recipes.length)
    ];

    document.getElementById(random.id)?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }

  return (
    <main className="app">

      {/* HEADER */}
      <header className="header">

        <div className="brand">
          <div className="brand-icon">
            <ChefHat size={25} />
          </div>

          <div>
            <h1>the little cookbook.</h1>
            <p>A collection of things worth cooking.</p>
          </div>
        </div>

        <div className="header-actions">
          <button
            className="icon-button"
            onClick={() => setFavouritesOnly(!favouritesOnly)}
            title="Show favourites"
          >
            <Heart
              size={19}
              fill={favouritesOnly ? "currentColor" : "none"}
            />
          </button>

          <button
            className="random-button"
            onClick={randomRecipe}
          >
            <Shuffle size={16} />
            Surprise me
          </button>
        </div>

      </header>

      {/* INTRODUCTION */}
      <section className="intro">
        <span className="eyebrow">MY PERSONAL RECIPE COLLECTION</span>

        <h2>Something delicious<br />
          <span>is always cooking.</span>
        </h2>

        <p>
          All my favourite recipes, collected in one little place.
        </p>
      </section>

      {/* SEARCH */}
      <section className="toolbar">

        <div className="search-box">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search recipes or ingredients..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          {search && (
            <button onClick={() => setSearch("")}>
              <X size={17} />
            </button>
          )}
        </div>

        <div className="sort-box">
          <ArrowUpDown size={16} />

          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            <option value="default">Default order</option>
            <option value="az">Alphabetical</option>
            <option value="time">Quickest first</option>
            <option value="time-desc">Longest first</option>
          </select>
        </div>

      </section>

      {/* CATEGORIES */}
      <section className="categories">

        {categories.map(item => (
          <button
            key={item}
            className={
              category === item
                ? "category active"
                : "category"
            }
            onClick={() => setCategory(item)}
          >
            {item === "all"
              ? "All recipes"
              : item.charAt(0).toUpperCase() + item.slice(1)}
          </button>
        ))}

      </section>

      {/* RECIPE COUNT */}
      <div className="results-heading">
        <div>
          <h3>
            {favouritesOnly ? "Your favourites" : "The recipe collection"}
          </h3>
          <p>
            {filteredRecipes.length} lovely recipes
          </p>
        </div>

        <BookOpen size={22} />
      </div>

      {/* RECIPES */}
      <section className="recipe-list">

        {filteredRecipes.length > 0 ? (

          filteredRecipes.map((recipe, index) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              index={index}
              isFavourite={favourites.includes(recipe.id)}
              onFavourite={() => toggleFavourite(recipe.id)}
              onCook={() => setCookRecipe(recipe)}
            />
          ))

        ) : (

          <div className="empty-state">
            <ChefHat size={42} />
            <h3>No recipes found</h3>
            <p>Try a different search or category.</p>

            <button
              onClick={() => {
                setSearch("");
                setCategory("all");
                setFavouritesOnly(false);
              }}
            >
              Show all recipes
            </button>
          </div>

        )}

      </section>

      {/* FOOTER */}
      <footer className="footer">
        <span>Made with love and a little bit of butter.</span>
        <span>© The Little Cookbook</span>
      </footer>

      {/* COOK MODE */}
      {cookRecipe && (
        <CookMode
          recipe={cookRecipe}
          onClose={() => setCookRecipe(null)}
        />
      )}

    </main>
  );
}

export default App;