import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const recipesDirectory = resolve("src/recipes");
const filenames = (await readdir(recipesDirectory))
  .filter(filename => filename.endsWith(".json"))
  .sort();
const supportedColours = new Set([
  "strawberry",
  "peach",
  "lemon",
  "mint",
  "sky",
  "lilac",
  "rose",
  "apple"
]);
const supportedDishes = new Set([
  "breakfast",
  "lunch",
  "dinner",
  "dessert",
  "baking",
  "sauce"
]);
const ids = new Set();
let errorCount = 0;

function report(filename, message) {
  console.error(`${filename}: ${message}`);
  errorCount += 1;
}

for (const filename of filenames) {
  let recipe;
  try {
    recipe = JSON.parse(
      await readFile(resolve(recipesDirectory, filename), "utf8")
    );
  } catch (error) {
    report(
      filename,
      `contains invalid JSON: ${error instanceof Error ? error.message : String(error)}`
    );
    continue;
  }

  const requiredStrings = ["id", "title", "dish", "description", "colour"];
  for (const property of requiredStrings) {
    if (
      typeof recipe[property] !== "string" ||
      !recipe[property].trim()
    ) {
      report(filename, `${property} must be a non-empty string`);
    }
  }

  if (!Number.isFinite(recipe.time) || recipe.time <= 0) {
    report(filename, "time must be a positive number");
  }
  if (!Number.isInteger(recipe.servings) || recipe.servings <= 0) {
    report(filename, "servings must be a positive integer");
  }
  if (
    !Array.isArray(recipe.ingredients) ||
    recipe.ingredients.length === 0 ||
    recipe.ingredients.some(ingredient => typeof ingredient !== "string")
  ) {
    report(filename, "ingredients must be a non-empty string array");
  }
  if (
    !Array.isArray(recipe.instructions) ||
    recipe.instructions.length === 0 ||
    recipe.instructions.some(instruction => typeof instruction !== "string")
  ) {
    report(filename, "instructions must be a non-empty string array");
  }
  if (
    recipe.prepTime !== undefined &&
    (!Number.isFinite(recipe.prepTime) || recipe.prepTime < 0)
  ) {
    report(filename, "prepTime must be a non-negative number");
  }
  if (
    recipe.tags !== undefined &&
    (!Array.isArray(recipe.tags) ||
      recipe.tags.some(tag => typeof tag !== "string"))
  ) {
    report(filename, "tags must be a string array");
  }
  if (!supportedColours.has(recipe.colour)) {
    report(filename, `uses unsupported colour "${recipe.colour}"`);
  }
  if (!supportedDishes.has(String(recipe.dish).toLowerCase())) {
    report(filename, `uses unsupported dish "${recipe.dish}"`);
  }
  if (ids.has(recipe.id)) {
    report(filename, `duplicates recipe id "${recipe.id}"`);
  }
  ids.add(recipe.id);
}

if (errorCount > 0) {
  console.error(`Recipe validation failed with ${errorCount} error(s).`);
  process.exitCode = 1;
} else {
  console.log(`Validated ${filenames.length} recipes successfully.`);
}
