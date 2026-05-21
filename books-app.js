(function gnuchanosBooks() {
  const LS_BOOKS = "gnuchanos_books_current";
  const LS_BOOKS_PROGRESS = "gnuchanos_books_progress";

  function i18nStr(key, vars, fb) {
    const v = vars && typeof vars === "object" && vars != null && !Array.isArray(vars) ? vars : {};
    if (typeof window.__gnuchanosT === "function") {
      const s = window.__gnuchanosT(key, v);
      if (s != null && s !== "") return s;
    }
    return fb != null ? String(fb) : key;
  }

  let booksData = null;
  let currentBookId = null;
  let currentChapterIdx = 0;
  let booksRoot = null;
  const BOOKS_JSON_VERSION = 1;

  function isObject(value) {
    return value && typeof value === "object" && !Array.isArray(value);
  }

  function getBookById(bookId) {
    if (!bookId || !booksData || !Array.isArray(booksData.books)) return null;
    return booksData.books.find((book) => book.id === bookId) || null;
  }

  function isValidBooksData(data) {
    if (!isObject(data) || !Array.isArray(data.books)) return false;
    return data.books.every((book) => {
      if (!isObject(book) || typeof book.id !== "string") return false;
      if (!Array.isArray(book.chapters)) return false;
      return book.chapters.every((chapter) => {
        if (!isObject(chapter) || (typeof chapter.number !== "number" && typeof chapter.number !== "string")) return false;
        if (chapter.titleKey && typeof chapter.titleKey !== "string") return false;
        if (!Array.isArray(chapter.sections)) return false;
        return chapter.sections.every((section) => {
          if (!isObject(section)) return false;
          if (section.titleKey && typeof section.titleKey !== "string") return false;
          if (section.contentKey && typeof section.contentKey !== "string") return false;
          return true;
        });
      });
    });
  }

  function normalizeBooksData(data) {
    if (!isValidBooksData(data)) return null;
    if (typeof data.version !== "number") data.version = BOOKS_JSON_VERSION;
    return data;
  }

  function loadBooksProgress() {
    try {
      const raw = localStorage.getItem(LS_BOOKS_PROGRESS);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveBooksProgress(bookId, chapterIdx) {
    if (!bookId) return;
    const progress = loadBooksProgress();
    progress[bookId] = Number.isInteger(chapterIdx) && chapterIdx >= 0 ? chapterIdx : 0;
    try {
      localStorage.setItem(LS_BOOKS_PROGRESS, JSON.stringify(progress));
    } catch {
      /* ignore */
    }
  }

  function getSavedChapter(bookId) {
    const progress = loadBooksProgress();
    const value = Object.prototype.hasOwnProperty.call(progress, bookId) ? progress[bookId] : 0;
    return Number.isInteger(value) && value >= 0 ? value : 0;
  }

  const BOOKS_FALLBACK_DATA = {
    version: 1,
    books: [
      {
        id: "c101",
        titleKey: "book_c101_title",
        authorKey: "book_c101_author",
        descriptionKey: "book_c101_desc",
        chapters: [
          {
            number: 1,
            titleKey: "book_c101_ch1_title",
            sections: [
              {
                titleKey: "book_c101_ch1_sec1_title",
                contentKey: "book_c101_ch1_sec1_content",
              },
              {
                titleKey: "book_c101_ch1_sec2_title",
                contentKey: "book_c101_ch1_sec2_content",
              },
            ],
          },
          {
            number: 2,
            titleKey: "book_c101_ch2_title",
            sections: [
              {
                titleKey: "book_c101_ch2_sec1_title",
                contentKey: "book_c101_ch2_sec1_content",
              },
              {
                titleKey: "book_c101_ch2_sec2_title",
                contentKey: "book_c101_ch2_sec2_content",
              },
            ],
          },
          {
            number: 3,
            titleKey: "book_c101_ch3_title",
            sections: [
              {
                titleKey: "book_c101_ch3_sec1_title",
                contentKey: "book_c101_ch3_sec1_content",
              },
            ],
          },
          {
            number: 4,
            titleKey: "book_c101_ch4_title",
            sections: [
              {
                titleKey: "book_c101_ch4_sec1_title",
                contentKey: "book_c101_ch4_sec1_content",
              },
              {
                titleKey: "book_c101_ch4_sec2_title",
                contentKey: "book_c101_ch4_sec2_content",
              },
            ],
          },
          {
            number: 5,
            titleKey: "book_c101_ch5_title",
            sections: [
              {
                titleKey: "book_c101_ch5_sec1_title",
                contentKey: "book_c101_ch5_sec1_content",
              },
              {
                titleKey: "book_c101_ch5_sec2_title",
                contentKey: "book_c101_ch5_sec2_content",
              },
            ],
          },
          {
            number: 6,
            titleKey: "book_c101_ch6_title",
            sections: [
              {
                titleKey: "book_c101_ch6_sec1_title",
                contentKey: "book_c101_ch6_sec1_content",
              },
              {
                titleKey: "book_c101_ch6_sec2_title",
                contentKey: "book_c101_ch6_sec2_content",
              },
            ],
          },
          {
            number: 7,
            titleKey: "book_c101_ch7_title",
            sections: [
              {
                titleKey: "book_c101_ch7_sec1_title",
                contentKey: "book_c101_ch7_sec1_content",
              },
              {
                titleKey: "book_c101_ch7_sec2_title",
                contentKey: "book_c101_ch7_sec2_content",
              },
            ],
          },
          {
            number: 8,
            titleKey: "book_c101_ch8_title",
            sections: [
              {
                titleKey: "book_c101_ch8_sec1_title",
                contentKey: "book_c101_ch8_sec1_content",
              },
              {
                titleKey: "book_c101_ch8_sec2_title",
                contentKey: "book_c101_ch8_sec2_content",
              },
            ],
          },
        ],
      },
    ],
  };

  async function loadBooksData() {
    booksData = BOOKS_FALLBACK_DATA;
    try {
      const response = await fetch(new URL("./books.json", document.baseURI));
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const json = await response.json();
      const normalized = normalizeBooksData(json);
      if (normalized) {
        booksData = normalized;
      } else {
        throw new Error("Invalid books.json structure");
      }
      return true;
    } catch (err) {
      console.warn("Failed to load books.json, using embedded fallback:", err);
      return true;
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatBookText(text) {
    if (typeof text !== "string") return "";
    const html = String(text).replace(/```([\s\S]*?)```/g, (_, code) => {
      return `<pre class="books-code"><code>${escapeHtml(code.trim())}</code></pre>`;
    });
    return html.replace(/\n/g, "<br>");
  }

  function ensureBooksShell(root) {
    let shell = root.querySelector(".books-shell");
    let sidebar = root.querySelector(".books-sidebar");
    let sidebarList = root.querySelector(".books-sidebar-list");
    let main = root.querySelector(".books-main");
    let toggle = root.querySelector(".books-sidebar-toggle");
    let booksContent = root.querySelector(".books-content");
    let showButton = root.querySelector(".books-sidebar-show");
    if (shell && sidebar && sidebarList && main && toggle) {
      // Ensure content container exists inside main. Move only non-footer children.
      if (!booksContent) {
        booksContent = document.createElement("div");
        booksContent.className = "books-content";
        booksContent.style.minHeight = "0";
        // move existing children except any .books-footer into the content
        const footerNode = Array.from(main.children).find((n) => n.classList && n.classList.contains("books-footer"));
        while (main.firstChild && main.firstChild !== footerNode) {
          booksContent.appendChild(main.firstChild);
        }
        if (footerNode) main.insertBefore(booksContent, footerNode);
        else main.appendChild(booksContent);
      }
      // If showButton exists but is not inside the shell, move it in and ensure a single handler
      if (showButton && !main.contains(showButton)) {
        showButton.classList.remove("books-sidebar-show--hidden");
        if (!main.contains(showButton)) {
          main.insertBefore(showButton, booksContent || main.firstChild);
        }
        if (!showButton.dataset.gchuBound) {
          showButton.addEventListener("click", () => {
            const sb = shell.querySelector(".books-sidebar");
            if (sb) sb.classList.remove("books-sidebar--hidden");
            showButton.classList.add("books-sidebar-show--hidden");
            const t = shell.querySelector(".books-sidebar-toggle");
            if (t) t.textContent = i18nStr("books_hide_sidebar", {}, "Hide");
          });
          showButton.dataset.gchuBound = "1";
        }
      }
      return { shell, sidebar, sidebarList, main, content: booksContent, toggle, showButton };
    }

    root.innerHTML = "";
    shell = document.createElement("div");
    shell.className = "books-shell";

    sidebar = document.createElement("aside");
    sidebar.className = "books-sidebar";

    const sidebarHeader = document.createElement("div");
    sidebarHeader.className = "books-sidebar-header";

    const sidebarTitle = document.createElement("div");
    sidebarTitle.className = "books-sidebar-title";
    sidebarTitle.textContent = i18nStr("books_categories", {}, "Categories");

    toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "shell-btn shell-btn--ghost mono books-sidebar-toggle";
    toggle.textContent = i18nStr("books_hide_sidebar", {}, "Hide");
    toggle.addEventListener("click", () => {
      const hidden = sidebar.classList.toggle("books-sidebar--hidden");
      toggle.textContent = hidden
        ? i18nStr("books_show_sidebar", {}, "Show")
        : i18nStr("books_hide_sidebar", {}, "Hide");
      if (showButton) {
        showButton.classList.toggle("books-sidebar-show--hidden", !hidden);
      }
    });

    sidebarHeader.appendChild(sidebarTitle);
    sidebarHeader.appendChild(toggle);
    sidebar.appendChild(sidebarHeader);

    sidebarList = document.createElement("ul");
    sidebarList.className = "books-sidebar-list";
    sidebar.appendChild(sidebarList);

    main = document.createElement("main");
    main.className = "books-main";

    showButton = document.createElement("button");
    showButton.type = "button";
    showButton.className = "shell-btn shell-btn--ghost mono books-sidebar-show books-sidebar-show--hidden";
    showButton.textContent = i18nStr("books_show_sidebar", {}, "Show");
    showButton.addEventListener("click", () => {
      sidebar.classList.remove("books-sidebar--hidden");
      showButton.classList.add("books-sidebar-show--hidden");
      toggle.textContent = i18nStr("books_hide_sidebar", {}, "Hide");
    });
    main.appendChild(showButton);

    booksContent = document.createElement("div");
    booksContent.className = "books-content";
    booksContent.style.minHeight = "0";
    main.appendChild(booksContent);

    shell.appendChild(sidebar);
    shell.appendChild(main);
    root.appendChild(shell);

    return { shell, sidebar, sidebarList, main, content: booksContent, toggle, showButton };
  }

  function setSidebarMode(root, enabled) {
    const { sidebar, showButton, toggle } = ensureBooksShell(root);
    if (!sidebar) return;
    sidebar.classList.toggle("books-sidebar--hidden", !enabled);
    if (showButton) showButton.classList.toggle("books-sidebar-show--hidden", enabled);
    if (toggle) {
      toggle.textContent = enabled
        ? i18nStr("books_hide_sidebar", {}, "Hide")
        : i18nStr("books_show_sidebar", {}, "Show");
    }
  }

  function populateBooksSidebar(root, activeBookId, chapterIdx) {
    const { sidebarList } = ensureBooksShell(root);
    sidebarList.innerHTML = "";
    if (!booksData || !booksData.books || booksData.books.length === 0) return;

    booksData.books.forEach((book) => {
      const item = document.createElement("li");
      item.className = "books-sidebar-item";
      if (book.id === activeBookId) item.classList.add("books-sidebar-item--active");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shell-btn shell-btn--ghost mono books-sidebar-button";
      btn.textContent = i18nStr(book.titleKey, {}, book.titleKey);
      btn.addEventListener("click", () => openBook(book.id, root));
      item.appendChild(btn);

      if (book.id === activeBookId && Array.isArray(book.chapters)) {
        const chapterList = document.createElement("ul");
        chapterList.className = "books-sidebar-chapters";
        book.chapters.forEach((chapter, idx) => {
          const chapterItem = document.createElement("li");
          const chapterBtn = document.createElement("button");
          chapterBtn.type = "button";
          chapterBtn.className = "shell-btn shell-btn--ghost mono books-sidebar-chapter";
          if (idx === chapterIdx) chapterBtn.classList.add("books-sidebar-chapter--active");
          chapterBtn.textContent = i18nStr(chapter.titleKey, {}, chapter.titleKey);
          chapterBtn.addEventListener("click", () => {
            currentChapterIdx = idx;
            renderBookChapter(root, book.id, idx);
          });
          chapterItem.appendChild(chapterBtn);
          chapterList.appendChild(chapterItem);
        });
        item.appendChild(chapterList);
      }

      sidebarList.appendChild(item);
    });
  }

  function renderBooksList(root, savedBookId) {
    const { main, content } = ensureBooksShell(root);
    content.innerHTML = "";
    setSidebarMode(root, false);

    const savedBook = savedBookId ? booksData.books.find((b) => b.id === savedBookId) : null;
    const savedChapter = savedBook ? getSavedChapter(savedBookId) : 0;
    if (savedBook && savedChapter > 0) {
      const resumeSection = document.createElement("div");
      resumeSection.className = "books-resume-section shell-muted mono";

      const resumeText = document.createElement("span");
      resumeText.textContent = i18nStr(
        "books_resume_from",
        { n: String(savedChapter + 1) },
        `Resume from chapter ${savedChapter + 1}`,
      );
      resumeSection.appendChild(resumeText);

      const resumeButton = document.createElement("button");
      resumeButton.type = "button";
      resumeButton.className = "shell-btn shell-btn--ghost mono books-resume-btn";
      resumeButton.textContent = i18nStr("books_resume", {}, "Resume");
      resumeButton.addEventListener("click", () => openBook(savedBookId, root));
      resumeSection.appendChild(resumeButton);

      content.appendChild(resumeSection);
    }

    if (!booksData || !booksData.books || booksData.books.length === 0) {
      const emptyDiv = document.createElement("div");
      emptyDiv.className = "shell-muted mono";
      emptyDiv.textContent = i18nStr("books_empty", {}, "Kullanılabilir kitap yok");
      content.appendChild(emptyDiv);
      return;
    }

    const list = document.createElement("ul");
    list.className = "books-list mono";
    booksData.books.forEach((book) => {
      const li = document.createElement("li");
      li.className = "books-list-item";

      const authorSpan = document.createElement("span");
      authorSpan.className = "books-list-author shell-muted";
      authorSpan.textContent = `${i18nStr(book.authorKey, {}, book.authorKey)} · ${
        book.chapters?.length ?? 0
      } ${i18nStr("books_chapters", {}, "chapters")}`;

      const titleSpan = document.createElement("span");
      titleSpan.className = "books-list-title";
      titleSpan.textContent = i18nStr(book.titleKey, {}, book.titleKey);

      const descSpan = document.createElement("span");
      descSpan.className = "books-list-desc shell-muted";
      descSpan.textContent = i18nStr(book.descriptionKey, {}, book.descriptionKey);

      const readBtn = document.createElement("button");
      readBtn.type = "button";
      readBtn.className = "shell-btn shell-btn--ghost mono";
      const savedChapter = getSavedChapter(book.id);
      const resumeMode = savedChapter > 0;
      readBtn.textContent = i18nStr(resumeMode ? "books_resume" : "books_read", {}, resumeMode ? "Resume" : "Oku");
      readBtn.addEventListener("click", () => openBook(book.id, root));

      if (resumeMode) {
        const progressNote = document.createElement("span");
        progressNote.className = "books-list-progress shell-muted";
        progressNote.textContent = i18nStr(
          "books_resume_from",
          { n: String(savedChapter + 1) },
          `Chapter ${savedChapter + 1}`,
        );
        li.appendChild(progressNote);
      }

      li.appendChild(authorSpan);
      li.appendChild(titleSpan);
      li.appendChild(descSpan);
      li.appendChild(readBtn);
      list.appendChild(li);
    });

    content.appendChild(list);
    populateBooksSidebar(root, currentBookId, currentChapterIdx);
  }

  function resolveBooksRoot(root) {
    if (root instanceof HTMLElement) booksRoot = root;
    return booksRoot || document.getElementById("books-root");
  }

  function renderBookChapter(root, bookId, chapterIdx) {
    root = resolveBooksRoot(root);
    if (!root) return;
    currentBookId = bookId;
    root = resolveBooksRoot(root);
    const { main, content } = ensureBooksShell(root);
    content.innerHTML = "";
    const book = getBookById(bookId);
    if (!book || !Array.isArray(book.chapters) || chapterIdx < 0 || chapterIdx >= book.chapters.length) {
      const errDiv = document.createElement("div");
      errDiv.className = "shell-muted mono";
      errDiv.textContent = i18nStr("books_load_err", {}, "Chapter not found");
      main.appendChild(errDiv);
      return;
    }
    saveBooksProgress(bookId, chapterIdx);

      const bookHeader = document.createElement("div");
      bookHeader.className = "books-book-header";

      const bookTitle = document.createElement("h2");
      bookTitle.className = "books-book-title mono";
      bookTitle.textContent = i18nStr(book.titleKey, {}, book.titleKey);
      bookHeader.appendChild(bookTitle);

      const bookMeta = document.createElement("div");
      bookMeta.className = "books-book-meta shell-muted";
      bookMeta.textContent = `${i18nStr(book.authorKey, {}, book.authorKey)} · ${book.chapters.length} ${i18nStr("books_chapters", {}, "chapters")}`;
      bookHeader.appendChild(bookMeta);
      content.appendChild(bookHeader);

    const chapter = book.chapters[chapterIdx];

    // Header with back button
    const header = document.createElement("div");
    header.className = "books-header";

    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "shell-btn shell-btn--ghost mono";
    backBtn.textContent = i18nStr("book_back_to_list", {}, "Back to books");
    backBtn.addEventListener("click", () => {
      currentBookId = null;
      const root = resolveBooksRoot();
      if (root) renderBooksList(root);
    });
    header.appendChild(backBtn);

    // Chapter title
    const chapterTitle = document.createElement("h3");
    chapterTitle.className = "books-chapter-title mono";
    chapterTitle.textContent = i18nStr(chapter.titleKey, {}, chapter.titleKey);
    header.appendChild(chapterTitle);

    content.appendChild(header);

    // Chapter content
    if (chapter.sections) {
      chapter.sections.forEach((section) => {
        const sectionDiv = document.createElement("div");
        sectionDiv.className = "books-section";

        const sectionTitle = document.createElement("h4");
        sectionTitle.className = "books-section-title mono";
        sectionTitle.textContent = i18nStr(section.titleKey, {}, section.titleKey);
        sectionDiv.appendChild(sectionTitle);

        const sectionContent = document.createElement("div");
        sectionContent.className = "books-section-content mono";
        sectionContent.innerHTML = formatBookText(i18nStr(section.contentKey, {}, section.contentKey));
        sectionDiv.appendChild(sectionContent);

        content.appendChild(sectionDiv);
      });
    }

    // Navigation footer
    const footer = document.createElement("div");
    footer.className = "books-footer mono";

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "shell-btn mono";
    prevBtn.textContent = i18nStr("book_prev_chapter", {}, "← Previous");
    prevBtn.disabled = chapterIdx === 0;
    prevBtn.addEventListener("click", () => {
      if (chapterIdx > 0) {
        currentChapterIdx = chapterIdx - 1;
        renderBookChapter(root, bookId, currentChapterIdx);
      }
    });
    footer.appendChild(prevBtn);

    const chapterInfo = document.createElement("span");
    chapterInfo.className = "books-chapter-info";
    chapterInfo.textContent = i18nStr(
      "book_chapter_of",
      { current: String(chapterIdx + 1), total: String(book.chapters.length) },
      `Chapter ${chapterIdx + 1} of ${book.chapters.length}`,
    );
    footer.appendChild(chapterInfo);

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "shell-btn mono";
    nextBtn.textContent = i18nStr("book_next_chapter", {}, "Next →");
    nextBtn.disabled = chapterIdx === book.chapters.length - 1;
    nextBtn.addEventListener("click", () => {
      if (chapterIdx < book.chapters.length - 1) {
        currentChapterIdx = chapterIdx + 1;
        renderBookChapter(root, bookId, currentChapterIdx);
      }
    });
    footer.appendChild(nextBtn);

    content.appendChild(footer);
    setSidebarMode(root, true);
    populateBooksSidebar(root, currentBookId, currentChapterIdx);
  }

  function openBook(bookId, root) {
    currentBookId = bookId;
    currentChapterIdx = getSavedChapter(bookId);
    try {
      localStorage.setItem(LS_BOOKS, bookId);
    } catch {
      /* ignore */
    }
    const resolvedRoot = resolveBooksRoot(root);
    if (resolvedRoot) renderBookChapter(resolvedRoot, bookId, currentChapterIdx);
  }

  function initBooksRoot(root) {
    const resolvedRoot = resolveBooksRoot(root);
    if (!resolvedRoot || resolvedRoot.dataset.gchuBooksBound === "1") return;
    resolvedRoot.dataset.gchuBooksBound = "1";

    (async () => {
      const p = document.createElement("p");
      p.className = "shell-muted mono";
      p.textContent = i18nStr("books_loading", {}, "Yükleniyor…");
      root.innerHTML = "";
      root.appendChild(p);

      await loadBooksData();
      try {
        const saved = localStorage.getItem(LS_BOOKS);
        if (saved && booksData?.books?.some((b) => b.id === saved)) {
          renderBooksList(resolvedRoot, saved);
        } else {
          renderBooksList(resolvedRoot);
        }
      } catch {
        renderBooksList(resolvedRoot);
      }
    })();
  }

  function refreshBooksLocale() {
    const root = resolveBooksRoot();
    if (!root || !booksData) return;

    if (currentBookId) {
      renderBookChapter(root, currentBookId, currentChapterIdx);
    } else {
      renderBooksList(root);
    }
  }

  window.__gnuchanosInitBooksRoot = initBooksRoot;
  window.__gnuchanosRefreshBooksLocale = refreshBooksLocale;
  window.__gnuchanosOpenBook = openBook;

  // Auto-init when modal appears
  document.addEventListener("DOMContentLoaded", () => {
    const root = document.getElementById("books-root");
    if (root) {
      initBooksRoot(root);
    }
  });

  // Hook into locale refresh system if available
  const originalRefreshWinTitles = window.__gnuchanosRefreshWinTitles;
  window.__gnuchanosRefreshWinTitles = function () {
    if (typeof originalRefreshWinTitles === "function") {
      originalRefreshWinTitles();
    }
    refreshBooksLocale();
  };
})();
