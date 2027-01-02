# My little Cookbook

*A personal collection of things worth cooking.*

A pastel-themed digital recipe book built with React, Vite and JSON. Recipes are stored as individual JSON files and automatically loaded into a beautiful collection of pastel recipe cards.

The website features a physical recipe binder aesthetic, with monochromatic pastel cards, binder rings, search, filtering, favourites and an interactive cooking mode.

---

## Features

- **Pastel rainbow design** – Each recipe has its own colour theme.
- **Recipe cards** – Binder-style cards with ingredients and instructions.
- **Search** – Search by recipe name, dish type, tags, difficulty, description or ingredient.
- **Categories** – Filter recipes by dish type.
- **Tags** – Filter by dietary needs and useful features.
- **Sorting** – Alphabetical, quickest, longest or recently added.
- **Favourites** – Save favourite recipes using LocalStorage.
- **Shareable filters** – Search and filter state is saved in the page URL.
- **Cook mode** – Accessible, full-screen, step-by-step cooking instructions with an ingredient preflight.
- **Cooking timers** – Start timers directly from steps that specify a duration.
- **Screen wake lock** – Optionally keep a supported phone or tablet screen awake while cooking.
- **Ingredient checklist** – Tick off ingredients as you prepare; progress is restored on your next visit.
- **Serving adjustments** – Scale ingredient quantities up or down.
- **Surprise me** – Randomly select a recipe.
- **Accessible controls** – Keyboard navigation, semantic controls, focus-managed dialogs and reduced-motion support.
- **Responsive design** – Works on desktop, tablet and mobile, with print-friendly recipe cards.
- **JSON-powered** – Add recipes without changing the application code.

---

## Technology

- React
- Vite
- JavaScript
- CSS
- Lucide React
- JSON
- GitHub Pages

---

## Getting started

### Prerequisites

You will need:

- Node.js
- npm
- Git

## Project structure

```text
recipiess.github.io/
│
├── src/
│   ├── components/
│   │   ├── RecipeCard.jsx
│   │   └── CookMode.jsx
│   │
│   ├── recipes/
│   │   ├── lasagne.json
│   │   ├── pancakes.json
│   │   └── carbonara.json
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
│
├── public/
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

**Important:** Recipe JSON files must be placed directly inside `src/recipes/` to be automatically imported by Vite.

---

## Creating a recipe

Every recipe is stored as an individual JSON file.

To create a new recipe:

1. Navigate to `src/recipes/`.
2. Create a new `.json` file.
3. Give it a descriptive filename.
4. Copy the recipe template below.
5. Fill in the recipe details.
6. Save the file.
7. Refresh your development website.

When you build and deploy the website, your new recipe will automatically appear.

### Example filename

```text
src/recipes/chicken-pie.json
```

### Recipe template

```json
{
  "id": "chicken-pie",
  "title": "Chicken Pie",
  "dish": "dinner",
  "time": 75,
  "servings": 4,
  "prepTime": 20,
  "difficulty": "Intermediate",
  "tags": ["Family favourite", "Make ahead"],
  "added": "2027-01-01",
  "description": "A comforting homemade chicken pie.",
  "colour": "peach",
  "ingredients": [
    "500g chicken breast",
    "1 onion",
    "200ml chicken stock",
    "150ml double cream",
    "1 sheet puff pastry",
    "1 egg"
  ],
  "instructions": [
    "Preheat the oven to 200°C.",
    "Dice the chicken and onion.",
    "Cook the chicken in a pan until browned.",
    "Add the onion and cook until softened.",
    "Pour in the chicken stock and cream.",
    "Simmer until the sauce thickens.",
    "Transfer the filling to an ovenproof dish.",
    "Cover with puff pastry and brush with beaten egg.",
    "Bake until the pastry is golden."
  ]
}
```

---

## Recipe JSON properties

| Property | Type | Required | Description |
|---|---|---|---|
| `id` | String | Yes | Unique recipe identifier |
| `title` | String | Yes | Recipe name |
| `dish` | String | Yes | Dish category |
| `time` | Number | Yes | Total cooking time in minutes |
| `servings` | Number | Yes | Number of people served |
| `prepTime` | Number | No | Preparation time in minutes |
| `difficulty` | String | No | Short difficulty label such as Easy or Intermediate |
| `tags` | Array | No | Searchable recipe and dietary tags |
| `added` | String | No | ISO date used by the Recently added sort |
| `description` | String | No | Short recipe description |
| `colour` | String | Yes | Recipe card colour theme |
| `ingredients` | Array | Yes | List of ingredients |
| `instructions` | Array | Yes | Ordered cooking instructions |

## Recipe rules
- Every recipe must have a unique `id`.
- IDs should be lowercase and use hyphens instead of spaces.
- Cooking time must be a number, not a string.
- Servings must be a number.
- Ingredients must be an array of strings.
- Instructions must be an array of strings.
- Dish types and colour names must use the supported values below.
- Optional `tags` must be an array of strings.
- `added` should use `YYYY-MM-DD` format.

---

## Available colours

Each recipe card has one monochromatic pastel theme.

The colour determines the card background, text, borders, buttons and other decorative elements.

Choose a colour by setting the `colour` property in your JSON file.

## Supported colours

| Colour value | Theme | Description |
|---|---|---|
| `strawberry` | 🌸 Strawberry | Soft pastel pink |
| `peach` | 🍑 Peach | Warm pastel peach |
| `lemon` | 🍋 Lemon | Soft lemony yellow |
| `mint` | 🌿 Mint | Fresh pastel green |
| `sky` | 🩵 Sky | Light pastel blue |
| `lilac` | 💜 Lilac | Soft lavender purple |
| `rose` | 🌷 Rose | Dusty pastel pink |
| `apple` | 🍏 Apple | Muted pastel green |

### Colour example

```json
{
  "title": "Lemon Cake",
  "colour": "lemon"
}
```

## Adding another colour theme

To add another colour theme, update the `colourThemes` object in:

```text
src/components/RecipeCard.jsx
```

Example:

```javascript
coral: {
  background: "#F4C9BC",
  dark: "#805044",
  accent: "#E9B2A2",
  border: "#EBC1B5"
}
```

You can then use `"coral"` in your recipe JSON files.

**Note:** If a recipe uses an unsupported colour, the application currently falls back to the strawberry theme.

---

## Available dish types

The `dish` property determines which category a recipe belongs to.

## Supported categories

| Dish value | Display name |
|---|---|
| `breakfast` | Breakfast |
| `lunch` | Lunch |
| `dinner` | Dinner |
| `dessert` | Dessert |
| `baking` | Baking |
| `sauce` | Sauce |

## Example

```json
{
  "title": "Chocolate Brownies",
  "dish": "dessert"
}
```

## Adding another dish type

To introduce another category, such as `drinks`, update the categories array in:

```text
src/App.jsx
```

Find:

```javascript
const categories = [
  "all",
  "breakfast",
  "lunch",
  "dinner",
  "dessert",
  "baking",
  "sauce"
];
```

Add your new category:

```javascript
const categories = [
  "all",
  "breakfast",
  "lunch",
  "dinner",
  "dessert",
  "baking",
  "drinks"
];
```

You can then use `"drinks"` in your recipe JSON files.

---

# Searching and sorting

The website automatically searches across:

- Recipe titles
- Dish categories
- Recipe descriptions
- Ingredients

Available sorting options:

- Default order
- Alphabetical (A–Z)
- Quickest cooking time first
- Longest cooking time first

Category filters can be combined with search and sorting.

---

## Favourites

Recipes can be added to favourites using the heart icon.

Favourites are saved in the browser's LocalStorage, meaning they persist when the website is revisited on the same browser.

Favourites are currently stored locally rather than synchronised between devices.

---

## Cook mode

Each recipe has a Cook This Recipe button.

Cook mode provides:

- Full-screen cooking interface.
- One instruction at a time.
- Step progress indicator.
- Previous and next navigation.
- Keyboard navigation using the left and right arrow keys.
- Escape key to exit.

---

## GitHub Pages deployment

The website can be hosted for free using GitHub Pages.

### Configuration

In `vite.config.js`, make sure the base path matches your repository name:

```javascript
export default defineConfig({
  plugins: [react()],
  base: "/pastel-pantry/"
});
```

If your repository is named `YOUR_USERNAME.github.io`, use:

```javascript
base: "/"
```

### Deployment

The repository includes a GitHub Actions workflow for automatic deployment.

To enable it:

1. Open your GitHub repository.
2. Navigate to Settings.
3. Select Pages.
4. Set the deployment source to GitHub Actions.
5. Push changes to the `main` branch.

GitHub Actions will automatically build and deploy the website.

### Adding new recipes after deployment

Simply:

1. Add your JSON file to `src/recipes/`.
2. Commit your changes.
3. Push to GitHub.

The website will rebuild automatically and include your new recipe.

---

## Recipe contribution checklist

Before committing a new recipe, check:

- [ ] JSON is valid.
- [ ] Recipe has a unique ID.
- [ ] Title is descriptive.
- [ ] Dish type is supported.
- [ ] Cooking time is a number.
- [ ] Servings are specified.
- [ ] Colour is supported.
- [ ] Ingredients are included.
- [ ] Instructions are included and in the correct order.

---

## Future ideas

Potential future improvements:

- [ ] Ingredient quantity scaling based on servings.
- [ ] Combined shopping lists.
- [ ] Cooking timers.
- [ ] Recipe images.
- [ ] Recipe collections and tags.
- [ ] Print-friendly recipe cards.
- [ ] multiple themes.
- [ ] Add and edit recipes through the website.
- [ ] Preparation time and cooking time as separate fields.
- [ ] Difficulty ratings.
- [ ] Recipe ratings and notes.
- [ ] Nutritional information.

---

**Made with love, a little bit of butter, and a lot of JSON.**