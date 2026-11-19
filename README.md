# Chef Gemini

An AI-powered recipe generator that turns the ingredients you have on hand into practical recipe ideas using Google Gemini.

**[Try Chef Gemini](https://chef-gemini-v2.netlify.app/)**

Chef Gemini began as a course project called **Chef Claude**. I extended the original project by adapting it to Google Gemini, moving the Gemini API request into a dedicated Netlify Function, and developing a custom system prompt to handle a wider range of ingredient combinations and edge cases.

## Features

- **Ingredient Management:** Add ingredients to a list, remove individual items, or clear the list.
- **Duplicate Prevention:** Avoids adding the same ingredient more than once.
- **AI Recipe Generation:** Uses Google Gemini to create recipes from available ingredients. At least four ingredients are required to start generation.
- **Custom Prompt Engineering:** Guides the model through unusual or conflicting combinations, sparse ingredient lists, ingredients that may work better in separate dishes, and ingredient add/remove suggestions.
- **Structured Recipes:** Presents generated results in Markdown with ingredients, quantities, instructions, and cooking tips.
- **Generation Limits:** Includes a client-side cooldown and daily generation limit, with their state stored in the browser's `localStorage`.
- **Serverless API Integration:** Sends Gemini requests through a Netlify Function rather than calling the Gemini API directly from the React UI.

## How It Works

1. Add the ingredients you have available.
2. Once the list contains at least four ingredients, request a recipe.
3. The application sends the ingredient list and its custom system prompt to the `recipe` Netlify Function.
4. The function reads the Gemini API key from its environment and requests a recipe from Google Gemini.
5. The generated Markdown recipe is displayed in the application.

The custom prompt is designed to handle different ingredient scenarios, including unusual combinations, conflicting ingredients, ingredients that can be separated into multiple dishes, and ingredients that can support multiple courses.

## Technology Stack

- **React 19** – User interface
- **Vite** – Development server and build tooling
- **JavaScript** – Application logic
- **Google Gemini API** – AI-powered recipe generation
- **Netlify Functions** – Server-side API integration
- **React Markdown** – Rendering generated recipes
- **Lucide React** – Icons
- **CSS** – Styling

## Getting Started

### Prerequisites

- Node.js and npm
- A Google Gemini API key
- Netlify CLI for local development

### Installation

Clone the repository and install its dependencies:

```bash
git clone https://github.com/thisisniloykhan/chef-gemini.git
cd chef-gemini
npm install
```

### Environment Variables

Configure your Google Gemini API key using the following environment variable:

```env
GEMINI_API_KEY=your_gemini_api_key
```

For local development, place it in a local environment file supported by Netlify CLI, such as `.env`.

**Important:** Never commit your API key or expose it in client-side code.

### Run Locally

The application uses a Netlify Function at `/.netlify/functions/recipe`. Run the project through Netlify CLI to make the function available during development:

```bash
npx netlify-cli dev
```

### Production Build

To create the production build:

```bash
npm run build
```

The generated production files are available in the `dist` directory.

## Deployment

The project is configured for deployment on Netlify.

| Configuration | Value |
|---|---|
| Build command | `npm run build` |
| Publish directory | `dist` |
| Functions directory | `netlify/functions` |

Set `GEMINI_API_KEY` in your Netlify site's environment variables before deployment.

Netlify uses the function in `netlify/functions/recipe.js` to communicate with Google Gemini.

## Generation Limits

The application includes browser-side generation limits implemented in `src/hooks/useRecipeRateLimit.js`.

- A five-minute cooldown after ten generation attempts.
- A maximum of thirty recipe generations within a rolling 24-hour window.
- Limit state is stored in the browser's `localStorage`.

These are client-side convenience controls, not server-enforced usage limits.

## Project Structure

```text
chef-gemini/
├── netlify/
│   └── functions/
│       └── recipe.js
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── Welcome.jsx
│   │   └── Page1/
│   ├── hooks/
│   │   └── useRecipeRateLimit.js
│   ├── ai.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── netlify.toml
├── package.json
└── vite.config.js
```

## Project Origin

Chef Gemini is an extension of a course project originally named **Chef Claude**. The original project provided the starting point. I extended it with Google Gemini integration, a dedicated Netlify Function, and custom prompt engineering to handle diverse ingredient combinations and edge cases.

---

**Live Demo:** [Chef Gemini](https://chef-gemini-v2.netlify.app/)
