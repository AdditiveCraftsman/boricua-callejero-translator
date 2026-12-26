# Boricua Translator

A local web app that explains complex text, in any language, in everyday Puerto Rican Spanish. Paste a dense transcript or article and get back something anyone can follow.

## What it does

- **Entender qué significa** (default): explains the text in plain words, breaking down technical terms and using local analogies.
- **Traducir**: converts the text into natural Puerto Rican Spanish, keeping its structure and detail.

Both work in two styles: **Cotidiano** (plain) and **Callejero** (more street). Two extras: **Números en palabras** writes numbers out for reading aloud, and **Preferencias de palabras** lets you list words you prefer.

## Quick start

You need [Node.js](https://nodejs.org/) 22 or newer. There are no packages to install.

1. Download this repository and open a terminal in its folder.
2. Create a file named `.env` with **one** of the options below.
3. Run `node --env-file=.env server.mjs`
4. Open <http://127.0.0.1:3210>

To look around without a model, run `node server.mjs` and select **Probar ejemplo**. It shows fixed sample text.

### Local model with LM Studio

Free and private: your text stays on your computer. Load a model in [LM Studio](https://lmstudio.ai/), start its local server, and copy the model's identifier.

```dotenv
AI_BASE_URL=http://127.0.0.1:1234/v1
AI_MODEL=your-model-identifier
```

### Google Gemini

Has a free tier, with limits. Google may use free-tier text to improve its products, so don't send anything private. Get a key and check the current free models in [Google AI Studio](https://aistudio.google.com/).

```dotenv
AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
AI_API_KEY=replace_with_your_key
AI_MODEL=replace_with_a_model_name
```

### OpenAI

Paid. Uses `gpt-5.4-mini` unless you set `OPENAI_MODEL`.

```dotenv
OPENAI_API_KEY=replace_with_your_key
```

Any other service with an OpenAI-compatible `/chat/completions` endpoint works the same way as Gemini. If `AI_BASE_URL` is set, the app uses it instead of OpenAI.

Each request takes up to 60,000 characters, about 10,000 words. The app warns you if the text is longer. Some models and free plans accept less. With an online service, your text, options and word preferences are sent to that service.

## Change how it writes

Edit [prompts/boricua-v2.md](prompts/boricua-v2.md) and restart the server. The app sends that file with every request.

To run the tests: `node --test server.test.mjs`. They use a simulated model, so they don't measure writing quality. For that, see the [test passages](tests/passages/README.md).

## Whose voice is it?

Nobody's in particular. It aims for the Spanish ordinary people in Puerto Rico speak, not one person's style.
