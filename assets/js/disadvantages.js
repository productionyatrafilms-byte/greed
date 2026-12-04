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

/*
 * Intro walk: the boy walks to his spot over the same 4s as the
 * background scroll and stands when the scenes start.
 */
function walkBoyToSpot() {
    setBoyWalking(true);
}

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

document.addEventListener("DOMContentLoaded", function () {
    const body = document.body;
    const boy = document.querySelector(".boy");
    const bucket = document.querySelector(".bucket");

    const pagesMenu =
        document.querySelector(".pages");

    const sceneContents =
        document.querySelectorAll(".scene-content");

    const sceneBoxes =
        document.querySelectorAll(".scene-box");

    const sceneVideos =
        document.querySelectorAll(".scene-box video");

    const previousButton =
        document.querySelector(".scene-nav-prev");

    const nextButton =
        document.querySelector(".scene-nav-next");

    const progressBar =
        document.querySelector(".scene-progress");

    const progressDots =
        document.querySelectorAll(".scene-dot");

    const progressFills =
        document.querySelectorAll(
            ".scene-progress-fill"
        );

    const totalScenes = sceneContents.length;

    /*
     * Must match the background and scene-world
     * transition duration in CSS.
     */
    const movementDuration = 4000;

    /*
     * Must match the boy and bucket upward
     * transform duration in CSS.
     */
    const liftMovementDuration = 2500;

    let currentScene = 0;

    let sceneStarted = false;
    let isMoving = false;

    let finalExitStarted = false;
    let liftMovementStarted = false;

    let boyAnimationCompleted = false;
    let backgroundAnimationCompleted = false;

    let sceneRevealTimeout = null;
    let movementTimeout = null;
    let finalBoyFallbackTimeout = null;
    let pageNavigationTimeout = null;

    /* =================================================
       REMOVE SCENE CLASSES
       ================================================= */

    function removeSceneClasses() {
        body.classList.remove(
            "bg-start",
            "bg-after-boy",
            "scene-1",
            "scene-2",
            "scene-3",
            "scene-4",
            "scene-5",
            "scene-6",
            "scene-7",
            "scene-8"
        );
    }

    /* =================================================
       RESET A SINGLE VIDEO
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
                "Video could not reset:",
                error
            );
        }
    }

    /* =================================================
       RESET ALL VIDEOS
       ================================================= */

    function resetAllVideos() {
        sceneVideos.forEach(function (video) {
            resetVideo(video);
        });
    }

    /* =================================================
       RESET ALL SCENES
       ================================================= */

    function resetAllScenes() {
        sceneContents.forEach(function (scene) {
            scene.classList.remove(
                "active",
                "scene-visible"
            );
        });

        sceneBoxes.forEach(function (box) {
            box.classList.remove("show-video");
        });

        resetAllVideos();
    }

    /* =================================================
       UPDATE PAGES MENU
       ================================================= */

    function updatePagesMenu() {
        if (!pagesMenu) {
            return;
        }

        const isLastScene =
            sceneStarted &&
            currentScene === totalScenes - 1 &&
            !isMoving &&
            !finalExitStarted;

        pagesMenu.classList.toggle(
            "visible",
            isLastScene
        );
    }

    /* =================================================
       HIDE PAGES MENU
       ================================================= */

    function hidePagesMenu() {
        if (!pagesMenu) {
            return;
        }

        pagesMenu.classList.remove("visible");
    }

    /* =================================================
       INITIAL PAGE STATE
       ================================================= */

    body.classList.remove(
        "boy-in",
        "boy-move",
        "boy-out",
        "final-exit",
        "boy-at-lift",
        "bucket-up"
    );

    removeSceneClasses();

    body.classList.add("bg-start");

    resetAllScenes();
    hidePagesMenu();

    /*
     * Keep the first scene structure ready.
     * Video and text remain hidden initially.
     */
    if (sceneContents[0]) {
        sceneContents[0].classList.add(
            "scene-visible"
        );
    }

    if (previousButton) {
        previousButton.classList.remove(
            "visible",
            "disabled",
            "moving"
        );
    }

    if (nextButton) {
        nextButton.classList.remove(
            "visible",
            "disabled",
            "moving"
        );
    }

    if (progressBar) {
        progressBar.classList.remove(
            "visible",
            "moving"
        );
    }

    progressDots.forEach(function (dot) {
        dot.classList.remove("lit", "current");
    });

    progressFills.forEach(function (fill) {
        fill.classList.remove("filled");
    });

    /* =================================================
       START BOY ENTRANCE
       ================================================= */

    window.addEventListener("load", function () {
        setTimeout(function () {
            body.classList.add("boy-in");
        }, 200);
    });

    /* =================================================
       START BOY AND BUCKET UPWARD MOVEMENT
       ================================================= */

    function startLiftMovement() {
        if (liftMovementStarted) {
            return;
        }

        liftMovementStarted = true;

        /*
         * Ensure the browser first renders:
         *
         * 1. Boy at the lift.
         * 2. Bucket at its initial position.
         * 3. Transform transitions enabled.
         *
         * After that, start both animations together.
         */
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                /*
                 * Force the browser to calculate the
                 * initial positions before changing
                 * the transform.
                 */
                if (boy) {
                    void boy.offsetHeight;
                }

                if (bucket) {
                    void bucket.offsetHeight;
                }

                /*
                 * One class starts both transforms at
                 * exactly the same moment.
                 */
                body.classList.add("bucket-up");
            });
        });

        /*
         * Fallback navigation.
         */
        clearTimeout(pageNavigationTimeout);

        pageNavigationTimeout = setTimeout(
            function () {
                window.location.href =
                    "how-to-overcome.html";
            },
            liftMovementDuration + 300
        );
    }

    /* =================================================
       BOY TRANSITION EVENTS
       ================================================= */

    if (boy) {
        boy.addEventListener(
            "transitionend",
            function (event) {
                /* -----------------------------------------
                   INITIAL DOWNWARD MOVEMENT
                   ----------------------------------------- */

                if (
                    event.propertyName === "top" &&
                    body.classList.contains("boy-in") &&
                    !boyAnimationCompleted
                ) {
                    boyAnimationCompleted = true;

                    /*
                     * Move the boy horizontally to
                     * his regular scene position.
                     */
                    body.classList.add("boy-move");
                    walkBoyToSpot();

                    /*
                     * Start the first background movement.
                     */
                    body.classList.remove("bg-start");

                    body.classList.add(
                        "bg-after-boy"
                    );

                    return;
                }

                /* -----------------------------------------
                   BOY REACHED THE LIFT
                   ----------------------------------------- */

                if (
                    event.propertyName === "left" &&
                    finalExitStarted &&
                    body.classList.contains(
                        "final-exit"
                    ) &&
                    !body.classList.contains(
                        "boy-at-lift"
                    )
                ) {
                    /*
                     * Boy has reached the lift.
                     * Reduce his z-index before starting
                     * the upward movement.
                     */
                    body.classList.add(
                        "boy-at-lift"
                    );

                    clearTimeout(
                        finalBoyFallbackTimeout
                    );

                    /*
                     * Boy and bucket now move upward
                     * at exactly the same moment.
                     */
                    setBoyWalking(false);
                    startLiftMovement();
                }
            }
        );
    }

    /* =================================================
       OPTIONAL BUCKET TRANSITION EVENT
       ================================================= */

    if (bucket) {
        bucket.addEventListener(
            "transitionend",
            function (event) {
                if (
                    event.propertyName === "transform" &&
                    body.classList.contains("bucket-up")
                ) {
                    clearTimeout(
                        pageNavigationTimeout
                    );

                    window.location.href =
                        "how-to-overcome.html";
                }
            }
        );
    }

    /* =================================================
       INITIAL BACKGROUND MOVEMENT FINISHED
       ================================================= */

    body.addEventListener(
        "transitionend",
        function (event) {
            const backgroundFinished =
                event.propertyName ===
                    "background-position" ||
                event.propertyName ===
                    "background-position-x";

            if (
                backgroundFinished &&
                body.classList.contains(
                    "bg-after-boy"
                ) &&
                !backgroundAnimationCompleted
            ) {
                backgroundAnimationCompleted = true;

                startScenes();
            }
        }
    );

    /* =================================================
       START SCENES
       ================================================= */

    function startScenes() {
        if (sceneStarted) {
            return;
        }

        sceneStarted = true;
        isMoving = false;
        currentScene = 0;
        setBoyWalking(false);

        hidePagesMenu();

        if (previousButton) {
            previousButton.classList.add("visible");
        }

        if (nextButton) {
            nextButton.classList.add("visible");
        }

        if (progressBar) {
            progressBar.classList.add("visible");
        }

        /*
         * Scene one uses the same position as
         * bg-after-boy.
         */
        body.classList.remove("bg-after-boy");

        body.classList.add("scene-1");

        sceneContents.forEach(function (scene, index) {
            scene.classList.remove(
                "active",
                "scene-visible"
            );

            if (index === 0) {
                scene.classList.add(
                    "scene-visible",
                    "active"
                );
            }
        });

        updateProgressBar();
        updateNavigationButtons();
        updatePagesMenu();
        revealCurrentScene();
    }

    /* =================================================
       SHOW A SELECTED SCENE
       ================================================= */

    function showScene(sceneIndex) {
        if (
            !sceneStarted ||
            isMoving ||
            finalExitStarted ||
            sceneIndex < 0 ||
            sceneIndex >= totalScenes ||
            sceneIndex === currentScene
        ) {
            return;
        }

        clearTimeout(sceneRevealTimeout);
        clearTimeout(movementTimeout);

        isMoving = true;

        /*
         * Hide the page links immediately when
         * leaving the final scene.
         */
        hidePagesMenu();

        const previousScene =
            sceneContents[currentScene];

        const destinationScene =
            sceneContents[sceneIndex];

        if (!previousScene || !destinationScene) {
            isMoving = false;
            updatePagesMenu();

            return;
        }

        /*
         * Hide the previous scene's video and text.
         */
        previousScene.classList.remove("active");

        const previousBox =
            previousScene.querySelector(".scene-box");

        const previousVideo =
            previousScene.querySelector("video");

        if (previousBox) {
            previousBox.classList.remove(
                "show-video"
            );
        }

        resetVideo(previousVideo);

        /*
         * Keep the previous scene structure visible
         * while it moves away.
         */
        previousScene.classList.add(
            "scene-visible"
        );

        /*
         * Prepare destination scene structure.
         */
        destinationScene.classList.add(
            "scene-visible"
        );

        destinationScene.classList.remove("active");

        const destinationBox =
            destinationScene.querySelector(
                ".scene-box"
            );

        if (destinationBox) {
            destinationBox.classList.remove(
                "show-video"
            );
        }

        currentScene = sceneIndex;

        if (previousButton) {
            previousButton.classList.add("moving");
        }

        if (nextButton) {
            nextButton.classList.add("moving");
        }

        if (progressBar) {
            progressBar.classList.add("moving");
        }

        setBoyWalking(true);

        updateBackground();
        updateProgressBar();

        movementTimeout = setTimeout(function () {
            setBoyWalking(false);

            sceneContents.forEach(
                function (scene, index) {
                    scene.classList.remove(
                        "active",
                        "scene-visible"
                    );

                    if (index === currentScene) {
                        scene.classList.add(
                            "scene-visible",
                            "active"
                        );
                    }
                }
            );

            isMoving = false;

            if (previousButton) {
                previousButton.classList.remove(
                    "moving"
                );
            }

            if (nextButton) {
                nextButton.classList.remove(
                    "moving"
                );
            }

            if (progressBar) {
                progressBar.classList.remove(
                    "moving"
                );
            }

            updateNavigationButtons();

            /*
             * The pages menu appears here only after
             * the final scene has completely reached
             * its position.
             */
            updatePagesMenu();

            revealCurrentScene();
        }, movementDuration);
    }

    /* =================================================
       REVEAL CURRENT SCENE
       ================================================= */

    function revealCurrentScene() {
        clearTimeout(sceneRevealTimeout);

        const requestedScene = currentScene;

        const activeScene =
            sceneContents[requestedScene];

        if (!activeScene) {
            return;
        }

        const activeBox =
            activeScene.querySelector(".scene-box");

        const activeVideo =
            activeScene.querySelector("video");

        sceneRevealTimeout = setTimeout(function () {
            if (
                currentScene !== requestedScene ||
                isMoving ||
                finalExitStarted
            ) {
                return;
            }

            activeScene.classList.add(
                "scene-visible",
                "active"
            );

            if (activeBox) {
                activeBox.classList.add(
                    "show-video"
                );
            }

            if (activeVideo) {
                try {
                    activeVideo.currentTime = 0;
                } catch (error) {
                    console.log(
                        "Video could not reset:",
                        error
                    );
                }

                const playPromise =
                    activeVideo.preload = "auto";
                    activeVideo.play();

                if (playPromise !== undefined) {
                    playPromise.catch(
                        function (error) {
                            console.log(
                                "Video autoplay was prevented:",
                                error
                            );
                        }
                    );
                }
            }
        }, 300);
    }

    /* =================================================
       UPDATE BACKGROUND
       ================================================= */

    function updateBackground() {
        removeSceneClasses();

        body.classList.add(
            "scene-" + (currentScene + 1)
        );
    }

    /* =================================================
       UPDATE PROGRESS BAR
       ================================================= */

    function updateProgressBar() {
        progressDots.forEach(
            function (dot, index) {
                dot.classList.toggle(
                    "lit",
                    index <= currentScene
                );

                dot.classList.toggle(
                    "current",
                    index === currentScene
                );
            }
        );

        progressFills.forEach(
            function (fill, index) {
                fill.classList.toggle(
                    "filled",
                    index < currentScene
                );
            }
        );
    }

    /* =================================================
       UPDATE NAVIGATION BUTTONS
       ================================================= */

    function updateNavigationButtons() {
        if (!previousButton || !nextButton) {
            return;
        }

        previousButton.classList.toggle(
            "disabled",
            currentScene === 0
        );

        /*
         * Keep Next enabled on the final slide.
         * On the final slide it starts the lift.
         */
        nextButton.classList.remove("disabled");
    }

    /* =================================================
       FINAL LIFT EXIT
       ================================================= */

    function startFinalExit() {
        if (
            finalExitStarted ||
            isMoving ||
            currentScene !== totalScenes - 1
        ) {
            return;
        }

        finalExitStarted = true;
        liftMovementStarted = false;
        isMoving = true;

        /*
         * Hide pages before starting the lift exit.
         */
        hidePagesMenu();

        clearTimeout(sceneRevealTimeout);
        clearTimeout(movementTimeout);
        clearTimeout(finalBoyFallbackTimeout);
        clearTimeout(pageNavigationTimeout);

        /*
         * Stop the final scene video.
         */
        const activeScene =
            sceneContents[currentScene];

        if (activeScene) {
            const activeVideo =
                activeScene.querySelector("video");

            if (activeVideo) {
                activeVideo.pause();
            }
        }

        /*
         * Disable navigation during the lift sequence.
         */
        if (previousButton) {
            previousButton.classList.add("moving");
        }

        if (nextButton) {
            nextButton.classList.add("moving");
        }

        /*
         * Adding final-exit:
         *
         * 1. Keeps the background fixed.
         * 2. Keeps scene eight fixed.
         * 3. Reveals the lift.
         * 4. Moves the boy to the lift.
         */
        body.classList.add("final-exit");
        setBoyWalking(true);

        /*
         * Fallback in case the boy's left transition
         * event does not fire.
         */
        finalBoyFallbackTimeout = setTimeout(
            function () {
                if (
                    !body.classList.contains(
                        "boy-at-lift"
                    )
                ) {
                    body.classList.add(
                        "boy-at-lift"
                    );

                    setBoyWalking(false);
                    startLiftMovement();
                }
            },
            1400
        );
    }

    /* =================================================
       PREVIOUS BUTTON
       ================================================= */

    if (previousButton) {
        previousButton.addEventListener(
            "click",
            function () {
                if (
                    !sceneStarted ||
                    isMoving ||
                    finalExitStarted ||
                    previousButton.classList.contains(
                        "disabled"
                    ) ||
                    currentScene <= 0
                ) {
                    return;
                }

                showScene(currentScene - 1);
            }
        );
    }

    /* =================================================
       NEXT BUTTON
       ================================================= */

    if (nextButton) {
        nextButton.addEventListener(
            "click",
            function () {
                if (
                    !sceneStarted ||
                    isMoving ||
                    finalExitStarted
                ) {
                    return;
                }

                /*
                 * On the final slide, start the lift
                 * animation instead of moving to
                 * another scene.
                 */
                if (
                    currentScene === totalScenes - 1
                ) {
                    startFinalExit();

                    return;
                }

                showScene(currentScene + 1);
            }
        );
    }

    /* =================================================
       PROGRESS DOT NAVIGATION
       ================================================= */

    progressDots.forEach(function (dot, index) {
        dot.addEventListener("click", function () {
            if (
                !sceneStarted ||
                isMoving ||
                finalExitStarted ||
                index === currentScene
            ) {
                return;
            }

            showScene(index);
        });
    });

    /* =================================================
       KEYBOARD NAVIGATION
       ================================================= */

    document.addEventListener(
        "keydown",
        function (event) {
            if (
                !sceneStarted ||
                isMoving ||
                finalExitStarted
            ) {
                return;
            }

            if (
                event.key === "ArrowLeft" &&
                currentScene > 0
            ) {
                showScene(currentScene - 1);

                return;
            }

            if (event.key === "ArrowRight") {
                if (
                    currentScene === totalScenes - 1
                ) {
                    startFinalExit();

                    return;
                }

                showScene(currentScene + 1);
            }
        }
    );

    /* =================================================
       BOY ANIMATION FALLBACK
       ================================================= */

    setTimeout(function () {
        if (!boyAnimationCompleted) {
            boyAnimationCompleted = true;

            body.classList.add("boy-in");
            body.classList.add("boy-move");
            walkBoyToSpot();

            body.classList.remove("bg-start");

            body.classList.add("bg-after-boy");
        }
    }, 2000);

    /* =================================================
       INITIAL BACKGROUND FALLBACK
       ================================================= */

    setTimeout(function () {
        if (!backgroundAnimationCompleted) {
            backgroundAnimationCompleted = true;

            startScenes();
        }
    }, 6200);

    /* =================================================
       PAGE VISIBILITY
       ================================================= */

    document.addEventListener(
        "visibilitychange",
        function () {
            if (document.hidden) {
                sceneVideos.forEach(function (video) {
                    video.pause();
                });

                return;
            }

            if (
                !isMoving &&
                sceneStarted &&
                !finalExitStarted
            ) {
                const activeScene =
                    sceneContents[currentScene];

                if (!activeScene) {
                    return;
                }

                const activeVideo =
                    activeScene.querySelector("video");

                if (activeVideo) {
                    const playPromise =
                        activeVideo.preload = "auto";
                        activeVideo.play();

                    if (playPromise !== undefined) {
                        playPromise.catch(
                            function () {}
                        );
                    }
                }

                /*
                 * Restore pages only when the user
                 * returns to the tab on the last scene.
                 */
                updatePagesMenu();
            }
        }
    );
});