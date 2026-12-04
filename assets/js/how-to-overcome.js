/* =====================================================
   BOY WALK / STAND SWITCH
   Moving  -> boy-walk.gif (restarted from frame 1)
   Standing -> boy-2.png
===================================================== */

const BOY_STAND_SRC = "./assets/images/boy-2.png";
const BOY_WALK_SRC = "./assets/images/boy-walk.gif";

[BOY_STAND_SRC, BOY_WALK_SRC].forEach(function (src) {
    new Image().src = src;
});

let boyIsWalking = false;

function setBoyWalking(isWalking) {
    const boyImg = document.querySelector(".boy");

    if (!boyImg || boyIsWalking === isWalking) {
        return;
    }

    boyIsWalking = isWalking;

    boyImg.setAttribute(
        "src",
        isWalking
            ? BOY_WALK_SRC + "?t=" + Date.now()
            : BOY_STAND_SRC
    );
}

/*
 * Reload the complete page when returning through
 * the browser Back button.
 */
window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        window.location.reload();
    }
});

/* =====================================================
   INITIAL LIFT AND BOY ANIMATION
===================================================== */

window.addEventListener("load", function () {
    const body = document.body;
    const innerMain = document.querySelector(".inner-main");
    const boy = document.querySelector(".boy");
    const pages = document.querySelector(".pages");

    /*
     * Make sure the completion popup is hidden whenever
     * the page loads or reloads.
     */
    body.classList.remove("level-complete");

    if (!innerMain || !boy) {
        console.error(
            "The .inner-main or .boy element is missing."
        );

        return;
    }

    if (pages) {
        pages.classList.remove("visible");
    }

    requestAnimationFrame(function () {
        requestAnimationFrame(function () {
            body.classList.add("lift-in");
        });
    });

    let liftCompleted = false;

    function completeLiftEntrance() {
        if (liftCompleted) {
            return;
        }

        liftCompleted = true;

        body.classList.add("lift-complete");
        body.classList.add("hide-lift");

        setTimeout(function () {
            /*
             * The boy walks out and the background starts
             * scrolling at the same moment, so he never stops
             * and starts again. He stands when the 4s move ends.
             */
            setBoyWalking(true);

            body.classList.add("boy-in");
            body.classList.add("bg-start");

            setTimeout(function () {
                initScene();
            }, 4000);
        }, 650);
    }

    innerMain.addEventListener(
        "transitionend",
        function handleLiftTransition(event) {
            if (event.propertyName !== "bottom") {
                return;
            }

            innerMain.removeEventListener(
                "transitionend",
                handleLiftTransition
            );

            completeLiftEntrance();
        }
    );

    /*
     * Fallback in case transitionend does not fire.
     */
    setTimeout(completeLiftEntrance, 2800);

});

/* =====================================================
   SCENE SYSTEM
===================================================== */

function initScene() {
    const body = document.body;

    // Intro move is done: boy stands.
    setBoyWalking(false);

    const scenes = [
        document.querySelector(".scene-content-1"),
        document.querySelector(".scene-content-2"),
        document.querySelector(".scene-content-3"),
        document.querySelector(".scene-content-4")
    ];

    const prevBtn =
        document.querySelector(".scene-nav-prev");

    const nextBtn =
        document.querySelector(".scene-nav-next");

    const progress =
        document.querySelector(".scene-progress");

    const pages =
        document.querySelector(".pages");

    const completionContainer =
        document.querySelector(".container");

    const progressFills = [
        document.querySelector(
            ".scene-progress-fill-1"
        ),

        document.querySelector(
            ".scene-progress-fill-2"
        ),

        document.querySelector(
            ".scene-progress-fill-3"
        )
    ];

    const progressDots = [
        document.querySelector(".scene-dot-1"),
        document.querySelector(".scene-dot-2"),
        document.querySelector(".scene-dot-3"),
        document.querySelector(".scene-dot-4")
    ];

    const requiredElements = [
        ...scenes,
        prevBtn,
        nextBtn,
        progress,
        completionContainer,
        ...progressFills,
        ...progressDots
    ];

    if (
        requiredElements.some(function (element) {
            return !element;
        })
    ) {
        console.error(
            "One or more required scene elements are missing."
        );

        return;
    }

    const BG_MOVE_TIME = 4000;
    const VIDEO_REVEAL_DELAY = 500;

    let currentScene = 1;
    let isMoving = false;
    let levelCompleted = false;

    let revealTimer = null;
    let movementTimer = null;

    /* =================================================
       PAGES MENU
    ================================================= */

    function hidePages() {
        if (pages) {
            pages.classList.remove("visible");
        }
    }

    function showPages() {
        if (pages) {
            pages.classList.add("visible");
        }
    }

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

    function stopAllVideos() {
        scenes.forEach(function (scene) {
            const video =
                scene.querySelector("video");

            resetVideo(video);
        });
    }

    function resetSceneMedia(scene) {
        if (!scene) {
            return;
        }

        const sceneBox =
            scene.querySelector(".scene-box");

        const video =
            scene.querySelector("video");

        if (sceneBox) {
            sceneBox.classList.remove(
                "show-video"
            );
        }

        resetVideo(video);
    }

    /* =================================================
       HIDE SCENES
    ================================================= */

    function hideAllScenes() {
        clearTimeout(revealTimer);

        scenes.forEach(function (scene) {
            scene.classList.remove("active");

            resetSceneMedia(scene);
        });

        stopAllVideos();
    }

    /* =================================================
       REVEAL VIDEO
    ================================================= */

    function revealSceneVideo(scene) {
        const sceneBox =
            scene.querySelector(".scene-box");

        const video =
            scene.querySelector("video");

        if (!sceneBox || !video) {
            return;
        }

        clearTimeout(revealTimer);

        revealTimer = setTimeout(function () {
            if (
                !scene.classList.contains("active") ||
                isMoving ||
                levelCompleted
            ) {
                return;
            }

            sceneBox.classList.add("show-video");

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
                        "Video autoplay was prevented:",
                        error
                    );
                });
            }
        }, VIDEO_REVEAL_DELAY);
    }

    /* =================================================
       PROGRESS BAR
    ================================================= */

    function updateProgress(sceneNumber) {
        progressFills.forEach(
            function (fill, index) {
                const trackNumber = index + 1;

                fill.classList.toggle(
                    "filled",
                    sceneNumber > trackNumber
                );
            }
        );

        progressDots.forEach(
            function (dot, index) {
                const dotNumber = index + 1;

                dot.classList.toggle(
                    "lit",
                    dotNumber <= sceneNumber
                );

                dot.classList.toggle(
                    "current",
                    dotNumber === sceneNumber
                );

                dot.setAttribute(
                    "aria-current",
                    dotNumber === sceneNumber
                        ? "step"
                        : "false"
                );
            }
        );
    }

    /* =================================================
       UPDATE NAVIGATION BUTTONS
    ================================================= */

    function updateNavigationButtons() {
        prevBtn.classList.toggle(
            "disabled",
            currentScene === 1
        );

        nextBtn.classList.remove("disabled");
    }

    /* =================================================
       SHOW SCENE
    ================================================= */

    function showScene(sceneNumber) {
        if (levelCompleted) {
            return;
        }

        hideAllScenes();
        hidePages();

        const selectedScene =
            scenes[sceneNumber - 1];

        if (!selectedScene) {
            return;
        }

        /*
         * Force the browser to calculate the hidden
         * position before applying the active class.
         */
        void selectedScene.offsetWidth;

        selectedScene.classList.add("active");

        currentScene = sceneNumber;

        updateProgress(sceneNumber);
        updateNavigationButtons();

        /*
         * Keep the pages menu behavior unchanged.
         */
        if (sceneNumber === scenes.length) {
            showPages();
        }

        revealSceneVideo(selectedScene);
    }

    /* =================================================
       REMOVE BACKGROUND CLASSES
    ================================================= */

    function removeBackgroundClasses() {
        body.classList.remove(
            "bg-start",
            "scene-1",
            "scene-2",
            "scene-3",
            "scene-4",
            "boy-out"
        );
    }

    /* =================================================
       MOVE TO SCENE
    ================================================= */

    function moveToScene(sceneNumber) {
        if (isMoving || levelCompleted) {
            return;
        }

        if (
            sceneNumber < 1 ||
            sceneNumber > scenes.length ||
            sceneNumber === currentScene
        ) {
            return;
        }

        isMoving = true;
        setBoyWalking(true);

        clearTimeout(revealTimer);
        clearTimeout(movementTimer);

        hideAllScenes();
        hidePages();

        prevBtn.classList.add("disabled");
        nextBtn.classList.add("disabled");

        progress.classList.add("moving");

        removeBackgroundClasses();

        /*
         * Update progress immediately when a dot
         * or navigation button is clicked.
         */
        updateProgress(sceneNumber);

        body.classList.add(
            `scene-${sceneNumber}`
        );

        movementTimer = setTimeout(function () {
            currentScene = sceneNumber;
            isMoving = false;
            setBoyWalking(false);

            progress.classList.remove("moving");

            showScene(sceneNumber);
        }, BG_MOVE_TIME);
    }

    /* =================================================
       SHOW LEVEL COMPLETED SCREEN
    ================================================= */

    function showLevelCompleted() {
        if (isMoving || levelCompleted) {
            return;
        }

        /*
         * Prevent any more scene navigation.
         */
        isMoving = true;
        levelCompleted = true;

        clearTimeout(revealTimer);
        clearTimeout(movementTimer);

        /*
         * Stop and reset all scene videos.
         */
        hideAllScenes();
        stopAllVideos();
        hidePages();

        /*
         * Remove interaction and visible states from
         * the navigation controls.
         */
        prevBtn.classList.remove("visible");
        nextBtn.classList.remove("visible");

        prevBtn.classList.add("disabled");
        nextBtn.classList.add("disabled");

        progress.classList.remove("visible");
        progress.classList.add("moving");

        /*
         * Do not change or remove the Scene 4 background.
         * Adding this class only hides the page elements
         * and shows the transparent black container.
         */
        body.classList.add("level-complete");
    }

    /* =================================================
       INITIAL SCENE
    ================================================= */

    removeBackgroundClasses();

    body.classList.add("scene-1");

    hidePages();

    prevBtn.classList.add("visible");
    nextBtn.classList.add("visible");
    progress.classList.add("visible");

    showScene(1);

    /* =================================================
       NEXT BUTTON
    ================================================= */

    nextBtn.addEventListener(
        "click",
        function () {
            if (isMoving || levelCompleted) {
                return;
            }

            if (currentScene < scenes.length) {
                moveToScene(currentScene + 1);

                return;
            }

            /*
             * On Scene 4, clicking Next hides everything
             * except the body background image and shows
             * the Level Completed container.
             */
            showLevelCompleted();
        }
    );

    /* =================================================
       PREVIOUS BUTTON
    ================================================= */

    prevBtn.addEventListener(
        "click",
        function () {
            if (
                isMoving ||
                levelCompleted ||
                currentScene <= 1
            ) {
                return;
            }

            moveToScene(currentScene - 1);
        }
    );

    /* =================================================
       CLICKABLE PROGRESS DOTS
    ================================================= */

    progressDots.forEach(
        function (dot, index) {
            const targetScene = index + 1;

            dot.setAttribute("role", "button");
            dot.setAttribute("tabindex", "0");

            dot.setAttribute(
                "aria-label",
                `Go to scene ${targetScene}`
            );

            function openSelectedScene() {
                if (
                    isMoving ||
                    levelCompleted ||
                    targetScene === currentScene
                ) {
                    return;
                }

                moveToScene(targetScene);
            }

            dot.addEventListener(
                "click",
                openSelectedScene
            );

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
        }
    );

    /* =================================================
       KEYBOARD NAVIGATION
    ================================================= */

    document.addEventListener(
        "keydown",
        function (event) {
            if (isMoving || levelCompleted) {
                return;
            }

            /*
             * Prevent Enter or Space on a focused dot
             * from triggering another navigation action.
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

            if (isMoving || levelCompleted) {
                return;
            }

            const activeScene =
                scenes[currentScene - 1];

            if (!activeScene) {
                return;
            }

            const sceneBox =
                activeScene.querySelector(
                    ".scene-box"
                );

            const video =
                activeScene.querySelector("video");

            if (
                !sceneBox ||
                !video ||
                !sceneBox.classList.contains(
                    "show-video"
                )
            ) {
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