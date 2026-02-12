# Screening Interview Voice Agent

A lightweight browser-based voice agent for screening interviews.

## Features

- Runs an interview flow with pre-defined screening questions.
- Reads questions aloud using browser speech synthesis.
- Captures spoken candidate responses with browser speech recognition.
- Builds a transcript in real time.

## Run locally

Because browsers limit microphone APIs on `file://`, run a local server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Browser support notes

- Speech recognition support varies; Chrome-based browsers generally work best.
- If speech recognition is not available, you can still use the UI but answer capture will remain disabled.
