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
   SCENE SYSTEM
===================================================== */

function initScene() {
    const body = document.body;

    const scene1 =
        document.querySelector(".scene-content-1");

    const scene2 =
        document.querySelector(".scene-content-2");

    const prevBtn =
        document.querySelector(".scene-nav-prev");

    const nextBtn =
        document.querySelector(".scene-nav-next");

    const progress =
        document.querySelector(".scene-progress");

    const fill =
        document.querySelector(".scene-progress-fill");

    const dot1 =
        document.querySelector(".scene-dot-1");

    const dot2 =
        document.querySelector(".scene-dot-2");

    const progressDots =
        document.querySelectorAll(".scene-dot");

    const pages =
        document.querySelector(".pages");

    /*
     * Stop the code if any required scene element
     * is missing.
     *
     * The pages element remains optional.
     */

    if (
        !scene1 ||
        !scene2 ||
        !prevBtn ||
        !nextBtn ||
        !progress ||
        !fill ||
        !dot1 ||
        !dot2
    ) {
        console.error(
            "Required scene elements are missing."
        );

        return;
    }

    const NEXT_URL =
        "what-are-we-greedy-for.html";

    const BG_MOVE_TIME = 4000;
    const BOY_EXIT_TIME = 2000;

    let currentScene = 1;
    let isMoving = false;
    let exitStarted = false;
    let movementTimer = null;

    /*
     * Keep the pages menu hidden until Scene 2
     * is active.
     */

    if (pages) {
        pages.classList.remove("visible");
    }

    /*
     * Display the navigation and progress controls.
     */

    prevBtn.classList.add("visible");
    nextBtn.classList.add("visible");
    progress.classList.add("visible");

    /* =================================================
       VIDEO CONTROLS
    ================================================= */

    function resetVideo(video) {
        if (!video) {
            return;
        }

        video.pause();

        try {
            video.currentTime = 0;
        } catch (error) {
            console.log(
                "Unable to reset video:",
                error
            );
        }
    }

    /*
     * Stop and reset all scene videos.
     */

    function stopAllVideos() {
        document
            .querySelectorAll(".scene-box video")
            .forEach(function (video) {
                resetVideo(video);
            });
    }

    /*
     * Restart and play the video inside the
     * given scene.
     */

    function playSceneVideo(scene) {
        const video = scene.querySelector("video");

        if (!video) {
            return;
        }

        try {
            video.currentTime = 0;
        } catch (error) {
            console.log(
                "Unable to restart video:",
                error
            );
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

    /* =================================================
       SCENE VISIBILITY
    ================================================= */

    /*
     * Hide all scenes and stop their videos.
     */

    function hideAllScenes() {
        scene1.classList.remove("active");
        scene2.classList.remove("active");

        stopAllVideos();
    }

    /*
     * Hide the pages menu.
     */

    function hidePages() {
        if (pages) {
            pages.classList.remove("visible");
        }
    }

    /*
     * Show the pages menu.
     */

    function showPages() {
        if (pages) {
            pages.classList.add("visible");
        }
    }

    /* =================================================
       PROGRESS BAR
    ================================================= */

    function updateProgress(sceneNumber) {
        /*
         * Scene 1 progress state.
         */

        if (sceneNumber === 1) {
            fill.classList.remove("filled");

            dot1.classList.add("lit");
            dot1.classList.add("current");

            dot2.classList.remove("lit");
            dot2.classList.remove("current");
        }

        /*
         * Scene 2 progress state.
         */

        if (sceneNumber === 2) {
            fill.classList.add("filled");

            dot1.classList.add("lit");
            dot1.classList.remove("current");

            dot2.classList.add("lit");
            dot2.classList.add("current");
        }

        /*
         * Accessibility state.
         */

        progressDots.forEach(function (dot) {
            const dotScene =
                Number(dot.dataset.scene);

            dot.setAttribute(
                "aria-current",
                dotScene === sceneNumber
                    ? "step"
                    : "false"
            );
        });
    }

    /* =================================================
       NAVIGATION BUTTONS
    ================================================= */

    function updateNavigationButtons() {
        prevBtn.classList.toggle(
            "disabled",
            currentScene === 1
        );

        nextBtn.classList.remove("disabled");
    }

    function disableNavigation() {
        prevBtn.classList.add("disabled");
        nextBtn.classList.add("disabled");

        progress.classList.add("moving");
    }

    function enableNavigation() {
        progress.classList.remove("moving");

        updateNavigationButtons();
    }

    /* =================================================
       DISPLAY SCENE
    ================================================= */

    function showScene(sceneNumber) {
        if (exitStarted) {
            return;
        }

        hideAllScenes();
        hidePages();

        if (sceneNumber === 1) {
            scene1.classList.add("active");

            playSceneVideo(scene1);
        }

        if (sceneNumber === 2) {
            scene2.classList.add("active");

            playSceneVideo(scene2);

            /*
             * Scene 2 is the last slide, so display
             * the pages menu here.
             */

            showPages();
        }

        currentScene = sceneNumber;

        updateProgress(sceneNumber);
        updateNavigationButtons();
    }

    /* =================================================
       BACKGROUND CLASSES
    ================================================= */

    function removeBackgroundClasses() {
        body.classList.remove(
            "bg-start",
            "scene-1",
            "scene-2",
            "scene-exit",
            "boy-out"
        );
    }

    /* =================================================
       MOVE TO SELECTED SCENE
    ================================================= */

    function moveToScene(sceneNumber) {
        if (
            isMoving ||
            exitStarted ||
            sceneNumber === currentScene ||
            sceneNumber < 1 ||
            sceneNumber > 2
        ) {
            return;
        }

        isMoving = true;

        clearTimeout(movementTimer);

        hideAllScenes();
        hidePages();
        disableNavigation();

        removeBackgroundClasses();

        /*
         * Start updating the progress bar while
         * the background is moving.
         */

        updateProgress(sceneNumber);

        body.classList.add(
            `scene-${sceneNumber}`
        );

        /*
         * Show the selected scene only after the
         * background movement finishes.
         */

        movementTimer = setTimeout(function () {
            currentScene = sceneNumber;
            isMoving = false;

            enableNavigation();
            showScene(sceneNumber);
        }, BG_MOVE_TIME);
    }

    /* =================================================
       EXIT AFTER LAST SCENE
    ================================================= */

    function exitLastScene() {
        if (isMoving || exitStarted) {
            return;
        }

        isMoving = true;
        exitStarted = true;

        clearTimeout(movementTimer);

        hideAllScenes();
        hidePages();

        /*
         * Disable and hide the controls.
         */

        prevBtn.classList.add("disabled");
        nextBtn.classList.add("disabled");

        prevBtn.classList.remove("visible");
        nextBtn.classList.remove("visible");

        progress.classList.remove("visible");
        progress.classList.add("moving");

        /*
         * Remove scene background classes.
         */

        body.classList.remove(
            "bg-start",
            "scene-1",
            "scene-2",
            "scene-exit"
        );

        /*
         * Instantly move the background to -230vw.
         * No background transition will run here.
         */

        const stageEl = document.querySelector(".stage");

        stageEl.style.transition = "none";
        stageEl.style.backgroundPosition =
            "-230vw center";

        /*
         * Force the browser to apply the instant
         * background position before moving the boy.
         */

        void stageEl.offsetWidth;

        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                /*
                 * Move the boy from its current
                 * position to 100vw.
                 */

                body.classList.remove("boy-in");
                body.classList.add("boy-out");
            });
        });

        /*
         * Open the next page after the boy exits.
         */

        setTimeout(function () {
            window.location.href = NEXT_URL;
        }, BOY_EXIT_TIME);
    }

    /* =================================================
       INITIAL SCENE
    ================================================= */

    /*
     * The background has already reached -100vw.
     * Set Scene 1 as the active background state.
     */

    body.classList.remove(
        "bg-start",
        "scene-2",
        "scene-exit",
        "boy-out"
    );

    body.classList.add("scene-1");

    showScene(1);

    /* =================================================
       NEXT BUTTON
    ================================================= */

    nextBtn.addEventListener(
        "click",
        function () {
            if (isMoving || exitStarted) {
                return;
            }

            if (currentScene === 1) {
                moveToScene(2);

                return;
            }

            if (currentScene === 2) {
                exitLastScene();
            }
        }
    );

    /* =================================================
       PREVIOUS BUTTON
    ================================================= */

    prevBtn.addEventListener(
        "click",
        function () {
            if (isMoving || exitStarted) {
                return;
            }

            if (currentScene === 2) {
                moveToScene(1);
            }
        }
    );

    /* =================================================
       CLICKABLE PROGRESS DOTS
    ================================================= */

    progressDots.forEach(function (dot, index) {
        const targetScene =
            Number(dot.dataset.scene) || index + 1;

        /*
         * Make each dot accessible through mouse
         * and keyboard.
         */

        dot.setAttribute("role", "button");
        dot.setAttribute("tabindex", "0");

        dot.setAttribute(
            "aria-label",
            `Go to scene ${targetScene}`
        );

        function openSelectedScene() {
            if (
                isMoving ||
                exitStarted ||
                targetScene === currentScene
            ) {
                return;
            }

            moveToScene(targetScene);
        }

        /*
         * Mouse or touch click.
         */

        dot.addEventListener(
            "click",
            openSelectedScene
        );

        /*
         * Keyboard Enter or Space.
         */

        dot.addEventListener(
            "keydown",
            function (event) {
                if (
                    event.key !== "Enter" &&
                    event.key !== " "
                ) {
                    return;
                }

                event.preventDefault();

                openSelectedScene();
            }
        );
    });

    /* =================================================
       KEYBOARD NAVIGATION
    ================================================= */

    document.addEventListener(
        "keydown",
        function (event) {
            if (isMoving || exitStarted) {
                return;
            }

            /*
             * The focused progress dot already handles
             * Enter and Space itself.
             */

            if (
                document.activeElement &&
                document.activeElement.classList.contains(
                    "scene-dot"
                )
            ) {
                return;
            }

            if (event.key === "ArrowRight") {
                nextBtn.click();
            }

            if (event.key === "ArrowLeft") {
                prevBtn.click();
            }
        }
    );

    /* =================================================
       PAGE VISIBILITY
    ================================================= */

    document.addEventListener(
        "visibilitychange",
        function () {
            if (document.hidden) {
                stopAllVideos();

                return;
            }

            if (isMoving || exitStarted) {
                return;
            }

            const activeScene =
                currentScene === 1
                    ? scene1
                    : scene2;

            if (
                !activeScene.classList.contains("active")
            ) {
                return;
            }

            const video =
                activeScene.querySelector("video");

            if (!video) {
                return;
            }

            video.preload = "auto";

            const playPromise = video.play();

            if (playPromise !== undefined) {
                playPromise.catch(function () {});
            }
        }
    );
}