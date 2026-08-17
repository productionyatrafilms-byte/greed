const btnEn = document.querySelector(".english");
const btnHi = document.querySelector(".hindi");
const btnGu = document.querySelector(".gujrati");

const DEFAULT_LANG = "English";
const STORAGE_KEY = "selectedLanguage";

let translations = {};

/* =====================================================
   LANGUAGE BUTTON AUDIO
===================================================== */

const languageAudios = {
  English: new Audio("./assets/audio/Eng.mpeg"),
  Hindi: new Audio("./assets/audio/Hin.mpeg"),
  Gujarati: new Audio("./assets/audio/Guj.mpeg")
};

Object.values(languageAudios).forEach((audio) => {
  audio.preload = "auto";
  audio.loop = false;
});

/* =====================================================
   PAGE CLICK AUDIO
===================================================== */

const pageAudio = new Audio("./assets/audio/topic.mp3");

pageAudio.preload = "auto";
pageAudio.loop = false;

/* =====================================================
   AUDIO HELPER FUNCTIONS
===================================================== */

function stopAudio(audio) {
  if (!audio) {
    return;
  }

  audio.pause();
  audio.currentTime = 0;
}

function stopAllLanguageAudios() {
  Object.values(languageAudios).forEach((audio) => {
    stopAudio(audio);
  });
}

/*
 * Stops all language audios before playing a new one.
 */
function playLanguageAudio(language) {
  stopAllLanguageAudios();
  stopAudio(pageAudio);

  const selectedAudio = languageAudios[language];

  if (!selectedAudio) {
    return;
  }

  selectedAudio.currentTime = 0;

  const playPromise = selectedAudio.play();

  if (playPromise !== undefined) {
    playPromise.catch((error) => {
      console.error(
        `Unable to play ${language} audio:`,
        error
      );
    });
  }
}

/* =====================================================
   ACTIVE LANGUAGE BUTTON
===================================================== */

function setActiveButton(activeBtn) {
  [btnEn, btnHi, btnGu].forEach((btn) => {
    if (btn) {
      btn.classList.remove("active");
    }
  });

  if (activeBtn) {
    activeBtn.classList.add("active");
  }
}

/* =====================================================
   APPLY LANGUAGE
===================================================== */

function applyLanguage(lang) {
  const langData = translations[lang];

  if (!langData) {
    console.error(
      `Translation data not found for: ${lang}`
    );

    return;
  }

  if (lang === "English") {
    document.documentElement.lang = "en";
    document.body.setAttribute("data-lang", "en");
    document.body.style.fontFamily =
      '"BalooRegular", sans-serif';

    setActiveButton(btnEn);
  } else if (lang === "Hindi") {
    document.documentElement.lang = "hi";
    document.body.setAttribute("data-lang", "hi");
    document.body.style.fontFamily =
      '"ITFDevanagari", sans-serif';

    setActiveButton(btnHi);
  } else if (lang === "Gujarati") {
    document.documentElement.lang = "gu";
    document.body.setAttribute("data-lang", "gu");
    document.body.style.fontFamily =
      '"NotoSansGujaratiRegular", sans-serif';

    setActiveButton(btnGu);
  }

  document
    .querySelectorAll("[data-lang-key]")
    .forEach((element) => {
      const key =
        element.getAttribute("data-lang-key");

      if (langData[key] !== undefined) {
        element.innerHTML = String(
          langData[key]
        ).replace(/\n/g, "<br>");
      }
    });

  localStorage.setItem(STORAGE_KEY, lang);
}

/* =====================================================
   CHECK PAGE REFRESH
===================================================== */

function isPageRefresh() {
  const navigationEntries =
    performance.getEntriesByType("navigation");

  if (navigationEntries.length > 0) {
    return navigationEntries[0].type === "reload";
  }

  return performance.navigation.type === 1;
}

/* =====================================================
   LOAD TRANSLATION DATA
===================================================== */

window.addEventListener(
  "DOMContentLoaded",
  function () {
    fetch("./assets/json/data.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Unable to load translations: ${response.status}`
          );
        }

        return response.json();
      })
      .then((data) => {
        translations = data;

        const savedLang =
          localStorage.getItem(STORAGE_KEY);

        let langToApply = DEFAULT_LANG;

        if (isPageRefresh()) {
          /*
           * Reset to English when the page is refreshed.
           * Audio does not play automatically.
           */
          langToApply = DEFAULT_LANG;

          localStorage.setItem(
            STORAGE_KEY,
            DEFAULT_LANG
          );
        } else {
          /*
           * Keep selected language during normal navigation.
           */
          langToApply =
            savedLang || DEFAULT_LANG;
        }

        applyLanguage(langToApply);
      })
      .catch((error) => {
        console.error(
          "Error loading translations:",
          error
        );
      });

    /* =====================================================
       PAGE CLICK EVENTS
    ===================================================== */

    const pages =
      document.querySelectorAll(".page");

    let pageNavigationStarted = false;

    pages.forEach((page) => {
      page.addEventListener(
        "click",
        function (event) {
          const destination =
            page.getAttribute("href");

          if (!destination) {
            return;
          }

          /*
           * Prevent immediate navigation so topic.mp3
           * can play first.
           */
          event.preventDefault();

          if (pageNavigationStarted) {
            return;
          }

          pageNavigationStarted = true;

          stopAllLanguageAudios();
          stopAudio(pageAudio);

          let navigationCompleted = false;
          let fallbackTimer;

          function openPage() {
            if (navigationCompleted) {
              return;
            }

            navigationCompleted = true;

            clearTimeout(fallbackTimer);

            window.location.href = destination;
          }

          /*
           * Navigate after topic.mp3 finishes.
           */
          pageAudio.addEventListener(
            "ended",
            openPage,
            { once: true }
          );

          pageAudio.addEventListener(
            "error",
            openPage,
            { once: true }
          );

          /*
           * Fallback if audio does not load or finish.
           */
          fallbackTimer = setTimeout(
            openPage,
            1500
          );

          pageAudio.currentTime = 0;

          const playPromise =
            pageAudio.play();

          if (playPromise !== undefined) {
            playPromise.catch((error) => {
              console.error(
                "Unable to play topic audio:",
                error
              );

              openPage();
            });
          }
        }
      );
    });
  }
);

/* =====================================================
   LANGUAGE BUTTON EVENTS
===================================================== */

if (btnEn) {
  btnEn.addEventListener("click", () => {
    applyLanguage("English");
    playLanguageAudio("English");
  });
}

if (btnHi) {
  btnHi.addEventListener("click", () => {
    applyLanguage("Hindi");
    playLanguageAudio("Hindi");
  });
}

if (btnGu) {
  btnGu.addEventListener("click", () => {
    applyLanguage("Gujarati");
    playLanguageAudio("Gujarati");
  });
}