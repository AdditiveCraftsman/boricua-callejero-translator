# Boricua Translator

A local web app that explains complex text, in any language, in everyday Puerto Rican Spanish. Paste a dense transcript or article and get back something anyone can follow.

## What it does

- **Entender qué significa** (default): explains the text in plain words, breaking down technical terms and using local analogies.
- **Traducir**: converts the text into natural Puerto Rican Spanish, keeping its structure and detail.

Both work in two styles: **Cotidiano** (plain) and **Callejero** (more street). Two extras: **Números en palabras** writes numbers out for reading aloud, and **Preferencias de palabras** lets you list words you prefer.

## Quick start

You need [Node.js](https://nodejs.org/) 22 or newer. There are no packages to install.

1. Download this repository and open a terminal in its folder.
2. Create a file named `.env` with your [OpenAI API key](https://platform.openai.com/api-keys):

   ```dotenv
   OPENAI_API_KEY=replace_with_your_key
   ```

3. Run `node --env-file=.env server.mjs`
4. Open <http://127.0.0.1:3210>

To look around without a key, run `node server.mjs` and select **Probar ejemplo**. It shows fixed sample text.

Good to know:

- Your text, options and word preferences are sent to OpenAI, and API usage can cost money.
- Each request takes up to 12,000 characters.
- The default model is `gpt-5.4-mini`. Set `OPENAI_MODEL` to change it.

## Change how it writes

Edit [prompts/boricua-v2.md](prompts/boricua-v2.md) and restart the server. The app sends that file with every request.

To run the tests: `node --test server.test.mjs`. They use a simulated model, so they don't measure writing quality. For that, see the [test passages](tests/passages/README.md).

## Whose voice is it?

Nobody's in particular. It aims for the Spanish ordinary people in Puerto Rico speak, not one person's style.
