import { X, Trash2 } from "lucide-react";

export default function IngredientsList(props) {
  const minutes = Math.floor(props.remainingTime / 60000);
  const seconds = Math.floor((props.remainingTime % 60000) / 1000);

  const resetDate = props.dailyResetAt ? new Date(props.dailyResetAt) : null;
  const resetTimeString = resetDate
    ? resetDate.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : "";

  let buttonLabel = "Get a recipe";
  if (props.dailyLimitActive) {
    buttonLabel = `Daily limit reached — try again at ${resetTimeString}`;
  } else if (props.cooldownActive) {
    buttonLabel = `Try again in ${minutes}:${seconds.toString().padStart(2, "0")}`;
  } else if (props.loading) {
    buttonLabel = "Generating...";
  }

  const ingredientsElement = props.ingredients.map((ingredient) => {
    return (
      <li key={ingredient}>
        <span className="ingredient-text">{ingredient}</span>
        <button
          onClick={() => props.removeIngredient(ingredient)}
          aria-label={`Remove ${ingredient}`}
          className="remove-ingredient-btn"
        >
          <X size={14} strokeWidth={2.5} />
        </button>
      </li>
    );
  });

  return (
    <section>
      <div className="list-container">
        <div className="list-header">
          <h2>Ingredients on hand:</h2>
          {props.ingredients.length > 0 && (
            <button
              onClick={props.clearIngredients}
              aria-label="Clear all ingredients"
              className="clear-ingredients-btn"
            >
              <Trash2 size={14} strokeWidth={2.5} /> Clear all
            </button>
          )}
        </div>
        <div className="ingredients-list-container">
          <ul
            className="ingredients-list"
            aria-live="polite"
            aria-label="Ingredients list"
          >
            {ingredientsElement}
          </ul>
        </div>
      </div>

      {props.ingredients.length > 3 ? (
        <div className="get-recipe-container" ref={props.recipeSection}>
          <h3>Ready for a recipe?</h3>
          <p>Generate a recipe from your list of ingredients.</p>
          <button
            onClick={props.getRecipe}
            disabled={
              props.loading || props.cooldownActive || props.dailyLimitActive
            }
          >
            {buttonLabel}
          </button>
        </div>
      ) : (
        <h2>Add at least 4 ingredients to get recipe(s)...</h2>
      )}
    </section>
  );
}
