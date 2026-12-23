# Boricua Translator

**Goal:** take complex content in any language and turn it into plain Boricua that anybody from the street understands on the first read. Heavy slang is optional. Being understood is not.

**Dímelo en boricua** is a local web app for translating or explaining text in Puerto Rican Spanish. Paste a passage in Spanish to restyle it, or try another language. It explains the text by default; choose **Traducir** for a faithful translation. Pick **Cotidiano** or **Callejero** for the style. Use **Números en palabras** for a script to read aloud.

## Run locally

Install [Node.js](https://nodejs.org/) 22 or newer. Download and extract this repository, open a terminal in its folder and run `node server.mjs`. Open [the app](http://127.0.0.1:3210). No package installation is required.

Select **Probar ejemplo** to compare four prepared versions without an API key. These examples illustrate the controls. They use fixed text and ignore personal preferences.

## Translate your own text

Create a local `.env` file beside server.mjs with the following line, replacing the placeholder with your own [OpenAI API key](https://platform.openai.com/api-keys).

```dotenv
OPENAI_API_KEY=replace_with_your_key
```

Stop the server with Ctrl+C and run `node --env-file=.env server.mjs`. Refresh the app. The server uses the OpenAI Responses API with gpt-5.4-mini by default. Set OPENAI_MODEL to override it. API usage can incur charges. Keep the key on the server.

The app listens on IPv4 loopback. Live requests send the text, selected options and wording preferences to OpenAI with store set to false. The browser saves only the preference field in local storage. Clear the field to remove it. Each request handles up to 12,000 UTF-16 code units.

## Instructions

The app sends [prompts/boricua-v2.md](prompts/boricua-v2.md) with every request, then adds the selected task, style and number format. Edit that file to change how it writes, and restart the server.

## Check the result

Run `node --test server.test.mjs` for local checks with a simulated provider. These checks cover the request path and error handling. Live translation quality still needs reader evaluation.

Try these cases with your own key.

- **Deadline.** “Service resumes Friday if payment posts by noon Thursday.” Ask whether a payment sent at eleven and recorded at one qualifies. Preserve the distinction between sending and posting and leave the later restoration date open.
- **Context.** Compare a reflective passage about breath with a clinical measurement of breathing. Check that natural word choices preserve the technical meaning where it matters.
- **Register.** Use identical text in both styles. Check whether the reader can explain the same facts, conditions and uncertainties. Record which version helped them answer correctly.
- **Dictation.** Try “Llego a las 3:30 con 2 cajas.” Verify both values and listen for natural phrasing when reading aloud.

This is an initial prototype. It aims for the Spanish ordinary people in Puerto Rico speak, not one person's voice. Personal style work lives in a separate project.
