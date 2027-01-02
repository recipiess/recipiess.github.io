import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpDown,
  BookOpen,
  ChefHat,
  Heart,
  Search,
  Shuffle,
  X
} from "lucide-react";

import RecipeCard from "./components/RecipeCard";
import CookMode from "./components/CookMode";

const recipeFiles = import.meta.glob("./recipes/*.json", {
  eager: true,
  import: "default"
});

const recipes = Object.values(recipeFiles).sort((a, b) =>
  a.title.localeCompare(b.title)
);

const preferredCategories = [
  "all",
  "breakfast",
  "lunch",
  "dinner",
  "dessert",
  "baking",
  "sauce"
];

const categories = preferredCategories
  .map(category => {
    if (category === "all") return category;
    return recipes.some(
      recipe => String(recipe.dish).toLowerCase() === category
    )
      ? category
      : null;
  })
  .filter(Boolean);

const availableTags = [
  ...new Set(recipes.flatMap(recipe => recipe.tags || []))
].sort();

function readFavourites() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("recipe-favourites") || "[]"
    );
    return Array.isArray(saved)
      ? saved.filter(item => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function readInitialSearch() {
  const params = new URLSearchParams(window.location.search);
  return {
    search: params.get("q") || "",
    category: categories.includes(params.get("category"))
      ? params.get("category")
      : "all",
    sort: ["az", "time", "time-desc", "recent"].includes(
      params.get("sort")
    )
      ? params.get("sort")
      : "default",
    favouritesOnly: params.get("favourites") === "1",
    tag: availableTags.includes(params.get("tag"))
      ? params.get("tag")
      : "all"
  };
}

function App() {
  const initial = useMemo(readInitialSearch, []);
  const [search, setSearch] = useState(initial.search);
  const [category, setCategory] = useState(initial.category);
  const [tag, setTag] = useState(initial.tag);
  const [sort, setSort] = useState(initial.sort);
  const [favouritesOnly, setFavouritesOnly] = useState(
    initial.favouritesOnly
  );
  const [favourites, setFavourites] = useState(readFavourites);
  const [cookRecipe, setCookRecipe] = useState(null);
  const [highlightedRecipe, setHighlightedRecipe] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        "recipe-favourites",
        JSON.stringify(favourites)
      );
    } catch {
      // Favourites remain available for this session if storage is blocked.
    }
  }, [favourites]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (category !== "all") params.set("category", category);
    if (tag !== "all") params.set("tag", tag);
    if (sort !== "default") params.set("sort", sort);
    if (favouritesOnly) params.set("favourites", "1");

    const query = params.toString();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
  }, [search, category, tag, sort, favouritesOnly]);

  function toggleFavourite(id) {
    setFavourites(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    );
  }

  const filteredRecipes = useMemo(() => {
    let result = [...recipes];
    const query = search.trim().toLowerCase();

    if (query) {
      result = result.filter(recipe => {
        const searchableText = [
          recipe.title,
          recipe.dish,
          recipe.description,
          recipe.difficulty,
          ...(recipe.tags || []),
          ...recipe.ingredients
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(query);
      });
    }

    if (category !== "all") {
      result = result.filter(
        recipe => String(recipe.dish).toLowerCase() === category
      );
    }

    if (tag !== "all") {
      result = result.filter(recipe => recipe.tags?.includes(tag));
    }

    if (favouritesOnly) {
      result = result.filter(recipe => favourites.includes(recipe.id));
    }

    if (sort === "az") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === "time") {
      result.sort((a, b) => a.time - b.time);
    } else if (sort === "time-desc") {
      result.sort((a, b) => b.time - a.time);
    } else if (sort === "recent") {
      result.sort((a, b) =>
        String(b.added || "").localeCompare(String(a.added || ""))
      );
    }

    return result;
  }, [search, category, tag, sort, favouritesOnly, favourites]);

  function randomRecipe() {
    if (!filteredRecipes.length) return;

    const random =
      filteredRecipes[
        Math.floor(Math.random() * filteredRecipes.length)
      ];

    setHighlightedRecipe({ id: random.id, requestedAt: Date.now() });
    window.requestAnimationFrame(() => {
      document.getElementById(random.id)?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
          .matches
          ? "auto"
          : "smooth",
        block: "center"
      });
    });
  }

  function clearFilters() {
    setSearch("");
    setCategory("all");
    setTag("all");
    setFavouritesOnly(false);
  }

  const hasFilters =
    search ||
    category !== "all" ||
    tag !== "all" ||
    favouritesOnly;

  return (
    <main className="app">
      <header className="header">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <ChefHat size={25} />
          </div>
          <div>
            <h1>My little cookbook.</h1>
            <p>A collection of things worth cooking.</p>
          </div>
        </div>

        <div className="header-actions">
          <button
            className={`icon-button${favouritesOnly ? " is-active" : ""}`}
            onClick={() => setFavouritesOnly(!favouritesOnly)}
            aria-label={
              favouritesOnly
                ? "Show all recipes"
                : "Show favourite recipes"
            }
            aria-pressed={favouritesOnly}
            title={
              favouritesOnly
                ? "Show all recipes"
                : "Show favourites"
            }
          >
            <Heart
              size={19}
              fill={favouritesOnly ? "currentColor" : "none"}
            />
          </button>

          <button
            className="random-button"
            onClick={randomRecipe}
            disabled={!filteredRecipes.length}
          >
            <Shuffle size={16} />
            Surprise me
          </button>
        </div>
      </header>

      <section className="intro" aria-labelledby="intro-title">
        <span className="eyebrow">MY PERSONAL RECIPE COLLECTION</span>
        <h2 id="intro-title">
          Something delicious
          <br />
          <span>is always cooking.</span>
        </h2>
        <p>All my favourite recipes, collected in one little place.</p>
      </section>

      <section className="toolbar" aria-label="Search and sort recipes">
        <label className="search-box">
          <Search size={19} aria-hidden="true" />
          <span className="visually-hidden">Search recipes</span>
          <input
            type="search"
            placeholder="Search recipes, tags or ingredients..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}
        </label>

        <label className="sort-box">
          <ArrowUpDown size={16} aria-hidden="true" />
          <span className="visually-hidden">Sort recipes</span>
          <select
            value={sort}
            onChange={event => setSort(event.target.value)}
          >
            <option value="default">Default order</option>
            <option value="az">Alphabetical</option>
            <option value="time">Quickest first</option>
            <option value="time-desc">Longest first</option>
            <option value="recent">Recently added</option>
          </select>
        </label>
      </section>

      <div className="filter-groups">
        <section className="categories" aria-label="Recipe categories">
          {categories.map(item => (
            <button
              key={item}
              className={
                category === item ? "category active" : "category"
              }
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
            >
              {item === "all"
                ? "All recipes"
                : item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          ))}
        </section>

        {availableTags.length > 0 && (
          <div className="tag-filter">
            <label htmlFor="tag-filter">Diet & features</label>
            <select
              id="tag-filter"
              value={tag}
              onChange={event => setTag(event.target.value)}
            >
              <option value="all">All recipes</option>
              {availableTags.map(availableTag => (
                <option key={availableTag} value={availableTag}>
                  {availableTag}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="results-heading">
        <div>
          <h3>
            {favouritesOnly ? "Your favourites" : "The recipe collection"}
          </h3>
          <p aria-live="polite">
            Showing {filteredRecipes.length} of {recipes.length} recipes
          </p>
        </div>
        <div className="results-actions">
          {hasFilters && (
            <button className="clear-filters" onClick={clearFilters}>
              Clear filters
            </button>
          )}
          <BookOpen size={22} aria-hidden="true" />
        </div>
      </div>

      <section className="recipe-list" aria-label="Recipe list">
        {filteredRecipes.length > 0 ? (
          filteredRecipes.map((recipe, index) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              index={index}
              isFavourite={favourites.includes(recipe.id)}
              onFavourite={() => toggleFavourite(recipe.id)}
              onCook={() => setCookRecipe(recipe)}
              surpriseRequest={highlightedRecipe}
            />
          ))
        ) : (
          <div className="empty-state">
            <ChefHat size={42} aria-hidden="true" />
            <h3>No recipes found</h3>
            <p>Try a different search, category or tag.</p>
            <button onClick={clearFilters}>Show all recipes</button>
          </div>
        )}
      </section>

      <footer className="footer">
        <span>Made with love and a little bit of butter.</span>
        <span>&copy; My little Cookbook</span>
      </footer>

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
