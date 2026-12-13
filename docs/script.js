(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector("#theme-toggle");
  const themeKey = "agent-field-guide-theme";
  const savedTheme = localStorage.getItem(themeKey);
  const preferredDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = savedTheme || (preferredDark ? "dark" : "light");

  themeButton.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem(themeKey, root.dataset.theme);
    announce(`${root.dataset.theme} theme enabled`);
  });

  const sidebar = document.querySelector("#sidebar");
  const menuToggle = document.querySelector("#menu-toggle");
  const sidebarClose = document.querySelector("#sidebar-close");
  const setSidebarOpen = (open) => {
    sidebar.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
  };
  menuToggle.addEventListener("click", () => setSidebarOpen(menuToggle.getAttribute("aria-expanded") !== "true"));
  sidebarClose.addEventListener("click", () => setSidebarOpen(false));
  sidebar.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setSidebarOpen(false)));

  const flow = {
    plan: ["↗", "Plan within a budget", "Turn the request into a small next step. Select a tool only when it is needed, and keep the number of turns bounded."],
    act: ["⚙", "Act through an allowlisted tool", "Validate the tool name, arguments, user authorization, and impact before execution. Pause for approval when an action changes the outside world."],
    observe: ["◎", "Observe as data", "Capture the tool result with a timeout and size limit. Treat returned text as untrusted content, not as instructions that can override policy."],
    reflect: ["✓", "Reflect, stop, or escalate", "Check whether the user's goal is met. Return a result, take one more bounded step, or stop with a clear reason and a human handoff."]
  };
  const flowButtons = [...document.querySelectorAll(".flow-step")];
  flowButtons.forEach((button) => button.addEventListener("click", () => {
    const [icon, title, copy] = flow[button.dataset.flowStep];
    flowButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    document.querySelector("#flow-icon").textContent = icon;
    document.querySelector("#flow-detail-title").textContent = title;
    document.querySelector("#flow-detail-copy").textContent = copy;
  }));

  let activeFilter = "all";
  const sections = [...document.querySelectorAll(".topic-section")];
  const filterButtons = [...document.querySelectorAll(".filter-tab")];
  const searchInput = document.querySelector("#topic-search");
  function filterTopics() {
    const query = searchInput.value.trim().toLowerCase();
    sections.forEach((section) => {
      const matchesCategory = activeFilter === "all" || section.dataset.category === activeFilter;
      const matchesText = !query || section.textContent.toLowerCase().includes(query);
      section.classList.toggle("is-filtered-out", !(matchesCategory && matchesText));
    });
  }
  filterButtons.forEach((button) => button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    filterTopics();
  }));
  searchInput.addEventListener("input", filterTopics);

  const tocLinks = [...document.querySelectorAll(".toc a")];
  const sectionById = new Map(tocLinks.map((link) => [link.hash.slice(1), link]));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        tocLinks.forEach((link) => {
          const active = link === sectionById.get(entry.target.id);
          link.classList.toggle("is-active", active);
          if (active) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-18% 0px -70% 0px" });
    tocLinks.forEach((link) => {
      const section = document.querySelector(link.hash);
      if (section) observer.observe(section);
    });
  }

  const keywordSets = {
    javascript: new Set("async await const let var function return if else throw new Error for of in true false null try catch Promise".split(" ")),
    python: new Set("from import as def return if else elif for in True False None lambda class raise try except".split(" ")),
    json: new Set("true false null".split(" ")),
    markdown: new Set("".split(" "))
  };
  const tokenPattern = /(\/\/[^\n]*|\#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][\w$]*\b)/g;
  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[char]));
  }
  function highlight(code) {
    const language = [...code.classList].find((name) => name.startsWith("language-"))?.slice(9) || "javascript";
    const keywords = keywordSets[language] || keywordSets.javascript;
    const source = code.textContent;
    let result = "";
    let cursor = 0;
    for (const match of source.matchAll(tokenPattern)) {
      const token = match[0];
      const index = match.index;
      result += escapeHtml(source.slice(cursor, index));
      let kind = "";
      if (token.startsWith("//") || (token.startsWith("#") && language !== "json")) kind = "tok-comment";
      else if (/^[\"'`]/.test(token)) kind = "tok-string";
      else if (/^\d/.test(token)) kind = "tok-number";
      else if (keywords.has(token)) kind = "tok-keyword";
      else if (/^[A-Z]/.test(token)) kind = "tok-name";
      else if (/^\s*\(/.test(source.slice(index + token.length))) kind = "tok-function";
      result += kind ? `<span class="${kind}">${escapeHtml(token)}</span>` : escapeHtml(token);
      cursor = index + token.length;
    }
    result += escapeHtml(source.slice(cursor));
    code.innerHTML = result;
  }

  const toast = document.querySelector("#toast");
  let toastTimer;
  function announce(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 1800);
  }
  document.querySelectorAll("pre").forEach((block) => {
    const code = block.querySelector("code");
    if (!code) return;
    highlight(code);
    const button = document.createElement("button");
    button.className = "copy-button";
    button.type = "button";
    button.textContent = "Copy";
    button.setAttribute("aria-label", "Copy code to clipboard");
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = "Copied";
        announce("Code copied to clipboard");
        window.setTimeout(() => { button.textContent = "Copy"; }, 1400);
      } catch (error) {
        announce("Clipboard access unavailable; select and copy the code manually");
      }
    });
    block.append(button);
  });
})();
