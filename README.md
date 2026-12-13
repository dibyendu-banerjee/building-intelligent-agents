# Building Intelligent Agents: Learn by Example

A static, dependency-free GitHub Pages learning site covering agent loops, MCP, skills, multi-agent coordination, model routing, LangChain, and evaluation.

## Preview locally

Open `docs/index.html` directly in a modern browser, or serve the folder locally:

```bash
python -m http.server 8000 --directory docs
```

Then visit `http://localhost:8000`.

## Publish with GitHub Pages

1. Open **Settings → Pages** for this repository.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch `main` and folder `/docs`, then save.
4. GitHub Pages will publish the site at `https://dibyendu-banerjee.github.io/building-intelligent-agents/` after deployment completes.

The site uses only HTML, CSS, and vanilla JavaScript; there is no build step or external runtime dependency. It includes a responsive layout, theme switcher, topic filters, search, active-section navigation, an interactive workflow explorer, collapsible deep dives, syntax highlighting, and copy buttons.

## Project structure

```text
docs/
  index.html
  styles.css
  script.js
  .nojekyll
```

All explanations and examples are original. Code snippets are educational demonstrations; provider SDKs, MCP transports, and LangChain APIs should be checked against the versions you deploy.
