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
   INITIAL BOY AND BACKGROUND ANIMATION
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
         * Start moving the background after the boy
         * reaches his position.
         */

        body.classList.add("bg-start");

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
        ...progressFills,
        ...progressDots
    ];

    if (
        requiredElements.some(function (element) {
            return !element;
        })
    ) {
        console.error(
            "Required scene elements are missing."
        );

        return;
    }

    const NEXT_URL = "disadvantages.html";

    const BG_MOVE_TIME = 4000;
    const BOY_EXIT_TIME = 2000;
    const COIN_FLIP_DELAY = 500;

    let currentScene = 1;
    let isMoving = false;
    let exitStarted = false;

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

    /*
     * Stop and reset every scene video.
     */

    function stopAllVideos() {
        scenes.forEach(function (scene) {
            const video =
                scene.querySelector("video");

            resetVideo(video);
        });
    }

    /*
     * Reset the coin and video animation.
     */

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
       REVEAL SCENE VIDEO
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
            /*
             * Prevent an old timer from revealing
             * an inactive scene.
             */

            if (
                !scene.classList.contains("active") ||
                isMoving ||
                exitStarted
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
                        "Video autoplay prevented:",
                        error
                    );
                });
            }
        }, COIN_FLIP_DELAY);
    }

    /* =================================================
       PROGRESS BAR
    ================================================= */

    function updateProgress(sceneNumber) {
        /*
         * Fill each track that comes before the
         * selected scene.
         */

        progressFills.forEach(
            function (fill, index) {
                const trackNumber = index + 1;

                fill.classList.toggle(
                    "filled",
                    sceneNumber > trackNumber
                );
            }
        );

        /*
         * Light every reached dot and mark the
         * current dot.
         */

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

        /*
         * Disable the progress dots while the
         * background is moving.
         */

        progress.classList.add("moving");
    }

    function enableNavigation() {
        progress.classList.remove("moving");

        updateNavigationButtons();
    }

    /* =================================================
       DISPLAY SELECTED SCENE
    ================================================= */

    function showScene(sceneNumber) {
        if (exitStarted) {
            return;
        }

        hideAllScenes();
        hidePages();

        const selectedScene =
            scenes[sceneNumber - 1];

        if (!selectedScene) {
            return;
        }

        selectedScene.classList.add("active");

        currentScene = sceneNumber;

        updateProgress(sceneNumber);
        updateNavigationButtons();

        /*
         * Show the pages menu only on Scene 4.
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
       MOVE TO SELECTED SCENE
    ================================================= */

    function moveToScene(sceneNumber) {
        if (
            isMoving ||
            exitStarted ||
            sceneNumber === currentScene ||
            sceneNumber < 1 ||
            sceneNumber > scenes.length
        ) {
            return;
        }

        isMoving = true;

        clearTimeout(revealTimer);
        clearTimeout(movementTimer);

        hideAllScenes();
        hidePages();
        disableNavigation();

        removeBackgroundClasses();

        /*
         * Update the complete progress state according
         * to the selected destination scene.
         *
         * This also works correctly when the user jumps
         * directly from Scene 1 to Scene 4.
         */

        updateProgress(sceneNumber);

        body.classList.add(
            `scene-${sceneNumber}`
        );

        /*
         * Show the selected content after the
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
       EXIT AFTER SCENE 4
    ================================================= */

    function exitLastScene() {
        if (isMoving || exitStarted) {
            return;
        }

        isMoving = true;
        exitStarted = true;

        clearTimeout(revealTimer);
        clearTimeout(movementTimer);

        hideAllScenes();
        hidePages();

        /*
         * Disable and hide the navigation controls.
         */

        prevBtn.classList.add("disabled");
        nextBtn.classList.add("disabled");

        prevBtn.classList.remove("visible");
        nextBtn.classList.remove("visible");

        progress.classList.remove("visible");
        progress.classList.add("moving");

        /*
         * Remove all scene background classes.
         */

        body.classList.remove(
            "bg-start",
            "scene-1",
            "scene-2",
            "scene-3",
            "scene-4"
        );

        /*
         * Instantly set the final background position.
         */

        body.style.transition = "none";
        body.style.backgroundPosition =
            "-390vw center";

        /*
         * Force the browser to apply the background
         * position immediately.
         */

        void body.offsetWidth;

        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                body.classList.remove("boy-in");
                body.classList.add("boy-out");
            });
        });

        /*
         * Navigate after the boy exits.
         */

        setTimeout(function () {
            window.location.href = NEXT_URL;
        }, BOY_EXIT_TIME);
    }

    /* =================================================
       INITIAL SCENE
    ================================================= */

    body.classList.remove(
        "bg-start",
        "scene-2",
        "scene-3",
        "scene-4",
        "boy-out"
    );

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
            if (isMoving || exitStarted) {
                return;
            }

            if (currentScene < scenes.length) {
                moveToScene(currentScene + 1);

                return;
            }

            exitLastScene();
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

            if (currentScene > 1) {
                moveToScene(currentScene - 1);
            }
        }
    );

    /* =================================================
       CLICKABLE PROGRESS DOTS
    ================================================= */

    progressDots.forEach(
        function (dot, index) {
            const targetScene =
                Number(dot.dataset.scene) ||
                index + 1;

            /*
             * Make the progress dot accessible through
             * mouse, touch and keyboard.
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
             * Mouse and touch click.
             */

            dot.addEventListener(
                "click",
                openSelectedScene
            );

            /*
             * Keyboard Enter and Space.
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
        }
    );

    /* =================================================
       ARROW KEY NAVIGATION
    ================================================= */

    document.addEventListener(
        "keydown",
        function (event) {
            if (isMoving || exitStarted) {
                return;
            }

            /*
             * Avoid duplicate behavior when a progress
             * dot is focused.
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
                scenes[currentScene - 1];

            if (
                !activeScene ||
                !activeScene.classList.contains(
                    "active"
                )
            ) {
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