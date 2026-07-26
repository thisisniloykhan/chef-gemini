import { useState, useEffect } from "react";
import GeminiRecipe from "./GeminiRecipe";
import IngredientsList from "./IngredientsList";
import { getRecipeFromChefGemini } from "../ai";
import WelcomeCard from "./WelcomeCard";

const MAX_CLICKS = 10;
const COOLDOWN_MS = 5 * 60 * 1000;

const MAX_DAILY_RECIPES = 30;
const DAILY_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours

export default function MainContent() {
  const [ingredients, setIngredients] = useState([]);

  const [recipe, setRecipe] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState(null);
  const [remainingTime, setRemainingTime] = useState(0);
  const [dailyLimitUntil, setDailyLimitUntil] = useState(null);
  const [dailyRemainingTime, setDailyRemainingTime] = useState(0);

  function addIngredient(formData) {
    const newIngredient = formData.get("ingredient").trim();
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

  useEffect(() => {
    const storedCooldown = localStorage.getItem("recipeCooldownUntil");
    if (storedCooldown && Date.now() < Number(storedCooldown)) {
      setCooldownUntil(Number(storedCooldown));
    } else {
      localStorage.removeItem("recipeCooldownUntil");
      localStorage.removeItem("recipeClickCount");
    }

    const storedDailyReset = localStorage.getItem("recipeDailyResetAt");
    if (storedDailyReset && Date.now() < Number(storedDailyReset)) {
      const dailyCount = Number(localStorage.getItem("recipeDailyCount") || 0);
      if (dailyCount >= MAX_DAILY_RECIPES) {
        setDailyLimitUntil(Number(storedDailyReset));
      }
    } else {
      localStorage.removeItem("recipeDailyResetAt");
      localStorage.removeItem("recipeDailyCount");
    }
  }, []);

  // Countdown ticker for short cooldown

  useEffect(() => {
    if (!cooldownUntil) return;

    const interval = setInterval(() => {
      const msLeft = cooldownUntil - Date.now();
      if (msLeft <= 0) {
        setCooldownUntil(null);
        setRemainingTime(0);
        localStorage.removeItem("recipeCooldownUntil");
        localStorage.removeItem("recipeClickCount");
        clearInterval(interval);
      } else {
        setRemainingTime(msLeft);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [cooldownUntil]);

  // Countdown ticker for daily limit

  useEffect(() => {
    if (!dailyLimitUntil) return;
    const interval = setInterval(() => {
      const msLeft = dailyLimitUntil - Date.now();
      if (msLeft <= 0) {
        setDailyLimitUntil(null);
        setDailyRemainingTime(0);
        localStorage.removeItem("recipeDailyResetAt");
        localStorage.removeItem("recipeDailyCount");
        clearInterval(interval);
      } else {
        setDailyRemainingTime(msLeft);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [dailyLimitUntil]);

  async function getRecipe() {
    if (cooldownUntil && Date.now() < cooldownUntil) return; // safety check

    if (dailyLimitUntil && Date.now() < dailyLimitUntil) return;

    const currentCount =
      Number(localStorage.getItem("recipeClickCount") || 0) + 1;
    localStorage.setItem("recipeClickCount", currentCount);

    if (currentCount >= MAX_CLICKS) {
      const until = Date.now() + COOLDOWN_MS;
      localStorage.setItem("recipeCooldownUntil", until);
      setCooldownUntil(until);
    }

    // --- Daily limiter ---
    let dailyResetAt = Number(localStorage.getItem("recipeDailyResetAt"));
    if (!dailyResetAt || Date.now() >= dailyResetAt) {
      dailyResetAt = Date.now() + DAILY_WINDOW_MS;
      localStorage.setItem("recipeDailyResetAt", dailyResetAt);
      localStorage.setItem("recipeDailyCount", 0);
    }
    const dailyCount =
      Number(localStorage.getItem("recipeDailyCount") || 0) + 1;
    localStorage.setItem("recipeDailyCount", dailyCount);
    if (dailyCount >= MAX_DAILY_RECIPES) {
      localStorage.setItem("recipeDailyResetAt", dailyResetAt);
      setDailyLimitUntil(dailyResetAt);
    }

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
          ingredients={ingredients}
          getRecipe={getRecipe}
          removeIngredient={removeIngredient}
          loading={loading}
          cooldownActive={!!cooldownUntil}
          remainingTime={remainingTime}
          dailyLimitActive={!!dailyLimitUntil}
          dailyRemainingTime={dailyRemainingTime}
          dailyResetAt={dailyLimitUntil}
        />
      ) : (
        <WelcomeCard />
      )}

      {recipe ? <GeminiRecipe recipe={recipe} /> : undefined}
    </main>
  );
}
