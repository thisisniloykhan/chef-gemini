import { useState, useEffect, useRef } from "react";
import IntroText from "./IntroText";
import GeminiRecipe from "./GeminiRecipe";
import IngredientsList from "./IngredientsList";
import { getRecipeFromChefGemini } from "../../ai";
import useRecipeRateLimit from "../../hooks/useRecipeRateLimit";


export default function MainContent() {
  const [ingredients, setIngredients] = useState([]);
  const [recipe, setRecipe] = useState("");
  const [loading, setLoading] = useState(false);

  const recipeSection = useRef(null);

  const {
    cooldownActive,
    remainingTime,
    dailyLimitActive,
    dailyRemainingTime,
    dailyResetAt,
    registerAttempt,
  } = useRecipeRateLimit();

  function addIngredient(formData) {
    const newIngredient = formData.get("ingredient").trim().toLowerCase();
    setIngredients((prevIngredients) => {
      if (prevIngredients.includes(newIngredient)) {
        return prevIngredients;
      }
      return [...prevIngredients, newIngredient];
    });
  }

  function removeIngredient(ingredientToRemove) {
    setIngredients((prevIngredients) =>
      prevIngredients.filter((ingredient) => ingredient !== ingredientToRemove),
    );
  }

  function clearIngredients() {
    setIngredients([]);
    setRecipe("");
  }

  useEffect(() => {
    if (recipe !== "" && recipeSection.current !== null) {
      recipeSection.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [recipe]);

  async function getRecipe() {
    const allowed = registerAttempt();
    if (!allowed) return;

    setLoading(true);
    try {
      const recipeMarkdown = await getRecipeFromChefGemini(ingredients);
      setRecipe(recipeMarkdown);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <form action={addIngredient} className="add-ingredient-form">
        <input
          type="text"
          placeholder="e.g. oregano"
          aria-label="Add ingredient"
          name="ingredient"
          required
          maxLength={30}
        />
        <button>Add ingredient</button>
      </form>

      {ingredients.length > 0 ? (
        <IngredientsList
          recipeSection={recipeSection}
          ingredients={ingredients}
          getRecipe={getRecipe}
          removeIngredient={removeIngredient}
          clearIngredients={clearIngredients}
          loading={loading}
          cooldownActive={cooldownActive}
          remainingTime={remainingTime}
          dailyLimitActive={dailyLimitActive}
          dailyRemainingTime={dailyRemainingTime}
          dailyResetAt={dailyResetAt}
        />
      ) : (
        <IntroText />
      )}

      {recipe ? <GeminiRecipe recipe={recipe} /> : undefined}
    </main>
  );
}
