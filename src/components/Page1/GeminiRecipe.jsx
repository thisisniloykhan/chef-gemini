import Markdown from "react-markdown";

export default function GeminiRecipe(props) {
  return (
    <section className="suggested-recipe" aria-label="polite">
      <article className="suggested-recipe-container">
        <h2>Chef Gemini Recommends:</h2>
        <Markdown>{props.recipe}</Markdown>
      </article>
    </section>
  );
}
