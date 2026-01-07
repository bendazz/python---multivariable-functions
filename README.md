# Multivariable Functions Practice (Frontend)

A tiny, self-contained web app for students to practice evaluating multivariable functions. It shows 10 questions; each question gives a function of 2 or 3 variables returning 1, 2, or 3 numbers. Students can think/work offline and then reveal the correct answer on demand. All math is rendered with KaTeX, with inline LaTeX using `$...$` and display math using `$$...$$`.

## Run

Open [index.html](index.html) in a browser.

If you prefer a local server:

```bash
python3 -m http.server 8000
# then open http://localhost:8000 in your browser
```

## Files

- [index.html](index.html): App shell, loads KaTeX and the script.
- [styles.css](styles.css): Minimal styling.
- [script.js](script.js): Renders the 10 questions and handles reveal-on-click.

## KaTeX configuration

We include KaTeX via CDN and explicitly enable inline `$...$` and display `$$...$$` delimiters using the auto-render plugin. Prompts and answers are re-rendered after they are added to the DOM so newly revealed answers display immediately.