/*
 * Reload the complete page when the user returns
 * through the browser Back button.
 *
 * This resets:
 * - Background position
 * - Boy position
 * - Scene animations
 * - Videos
 * - Navigation buttons
 * - Progress bar
 * - JavaScript variables
 */

window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        window.location.reload();
    }
});

/* =====================================================
   INITIAL BOY ANIMATION
===================================================== */

window.addEventListener("load", function () {
    const body = document.body;
    const boy = document.querySelector(".boy");
    const pages = document.querySelector(".pages");

    if (!boy) {
        console.error("The .boy element is missing.");

        return;
    }

    /*
     * Keep the pages menu hidden initially.
     */

    if (pages) {
        pages.classList.remove("visible");
    }

    /*
     * Start the boy entrance animation.
     */

    requestAnimationFrame(function () {
        requestAnimationFrame(function () {
            body.classList.add("boy-in");
        });
    });

    let boyEntranceCompleted = false;

    function completeBoyEntrance() {
        if (boyEntranceCompleted) {
            return;
        }

        boyEntranceCompleted = true;

        /*
         * After the boy reaches 8vw, start moving
         * the background to -100vw.
         */

        body.classList.add("bg-start");

        /*
         * Wait until the four-second background
         * movement finishes.
         */

        setTimeout(function () {
            initScene();
        }, 4000);
    }

    boy.addEventListener(
        "transitionend",
        function boyMoveDone(event) {
            if (event.propertyName !== "left") {
                return;
            }

            boy.removeEventListener(
                "transitionend",
                boyMoveDone
            );

            completeBoyEntrance();
        }
    );

    /*
     * Fallback in case transitionend does not fire.
     */

    setTimeout(completeBoyEntrance, 1500);
});

/* =====================================================
   SCENE SYSTEM (single scene)
===================================================== */

function initScene() {
    const body = document.body;

    const scene1 =
        document.querySelector(".scene-content-1");

    const nextBtn =
        document.querySelector(".scene-nav-next");

    const pages =
        document.querySelector(".pages");

    if (!scene1 || !nextBtn) {
        console.error(
            "Required scene elements are missing."
        );

        return;
    }

    const NEXT_URL =
        "what-are-we-greedy-for.html";

    const BOY_EXIT_TIME = 2000;

    let exitStarted = false;

    const video = scene1.querySelector("video");

    function playSceneVideo() {
        if (!video) {
            return;
        }

        video.preload = "auto";

        const playPromise = video.play();

        if (playPromise !== undefined) {
            playPromise.catch(function (error) {
                console.log(
                    "Video autoplay prevented:",
                    error
                );
            });
        }
    }

    /*
     * Scene 1 is the only (and last) slide, so show
     * the pages menu and the next button right away.
     */

    body.classList.remove(
        "bg-start",
        "scene-2",
        "scene-exit",
        "boy-out"
    );

    body.classList.add("scene-1");

    scene1.classList.add("active");

    if (pages) {
        pages.classList.add("visible");
    }

    nextBtn.classList.add("visible");

    playSceneVideo();

    /* =================================================
       EXIT AFTER THE ONLY SCENE
    ================================================= */

    function exitLastScene() {
        if (exitStarted) {
            return;
        }

        exitStarted = true;

        scene1.classList.remove("active");

        if (video) {
            video.pause();
        }

        if (pages) {
            pages.classList.remove("visible");
        }

        nextBtn.classList.add("disabled");
        nextBtn.classList.remove("visible");

        body.classList.remove(
            "bg-start",
            "scene-1",
            "scene-2",
            "scene-exit"
        );

        /*
         * Instantly move the background to -230vw.
         */

        const stageEl = document.querySelector(".stage");

        stageEl.style.transition = "none";
        stageEl.style.backgroundPosition =
            "-230vw center";

        void stageEl.offsetWidth;

        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                body.classList.remove("boy-in");
                body.classList.add("boy-out");
            });
        });

        setTimeout(function () {
            window.location.href = NEXT_URL;
        }, BOY_EXIT_TIME);
    }

    nextBtn.addEventListener("click", exitLastScene);

    document.addEventListener(
        "keydown",
        function (event) {
            if (event.key === "ArrowRight") {
                nextBtn.click();
            }
        }
    );

    document.addEventListener(
        "visibilitychange",
        function () {
            if (document.hidden) {
                if (video) {
                    video.pause();
                }

                return;
            }

            if (!exitStarted) {
                playSceneVideo();
            }
        }
    );
}
