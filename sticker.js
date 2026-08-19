(function () {

    /* =====================================================
       CONFIGURATION
    ===================================================== */

    // Cursor-following sticker
    const STICKER_SRC = "./images/im5.png";

    // Size of cursor sticker
    const STICKER_SIZE = 150;

    // Sticker follow speed
    const STICKER_LERP = 0.12;

    // Number of trail points
    const CHAIN_POINTS = 14;

    // Trail follow speed
    const CHAIN_LERP = 0.35;

    // Number of glowing threads
    const THREAD_COUNT = 7;

    // Set true if you want to hide normal mouse cursor
    const HIDE_CURSOR = false;


    /* =====================================================
       HIDE NORMAL CURSOR
    ===================================================== */

    if (HIDE_CURSOR) {

        const style =
            document.createElement("style");

        style.textContent = "*, *::before, *::after { cursor: none !important; }";

        document.head.appendChild(style);
    }


    /* =====================================================
       CREATE CANVAS
    ===================================================== */

    const canvas =
        document.createElement("canvas");


    Object.assign(
        canvas.style,
        {

            position: "fixed",

            top: "0",

            left: "0",

            width: "100%",

            height: "100%",

            pointerEvents: "none",

            zIndex: "9998"

        }
    );


    document.body.appendChild(canvas);


    const ctx =
        canvas.getContext("2d");


    /* =====================================================
       RESIZE CANVAS
    ===================================================== */

    function resize() {

        const dpr =
            window.devicePixelRatio || 1;


        canvas.width =
            window.innerWidth * dpr;


        canvas.height =
            window.innerHeight * dpr;


        canvas.style.width =
            window.innerWidth + "px";


        canvas.style.height =
            window.innerHeight + "px";


        ctx.setTransform(
            dpr,
            0,
            0,
            dpr,
            0,
            0
        );
    }


    resize();


    window.addEventListener(
        "resize",
        resize
    );


    /* =====================================================
       CREATE CURSOR STICKER
    ===================================================== */

    const sticker =
        document.createElement("img");


    sticker.src =
        STICKER_SRC;


    Object.assign(
        sticker.style,
        {

            position: "fixed",

            width:
                STICKER_SIZE + "px",

            height:
                STICKER_SIZE + "px",

            objectFit: "contain",

            pointerEvents: "none",

            zIndex: "9999",

            transform:
                "translate(-50%, -50%)",

            userSelect: "none",

            display: "block"
        }
    );


    document.body.appendChild(sticker);


    /* =====================================================
       MOUSE POSITION
    ===================================================== */

    let mouseX =
        window.innerWidth / 2;

    let mouseY =
        window.innerHeight / 2;


    /* =====================================================
       STICKER POSITION
    ===================================================== */

    let stickerX =
        mouseX;

    let stickerY =
        mouseY;


    let previousStickerX =
        stickerX;


    /* =====================================================
       STICKER FLIP
    ===================================================== */

    let targetScaleX = 1;

    let currentScaleX = 1;


    /* =====================================================
       TRAIL POINTS
    ===================================================== */

    const points =
        Array.from(
            {
                length: CHAIN_POINTS
            },
            function () {

                return {

                    x: mouseX,

                    y: mouseY

                };
            }
        );


    /* =====================================================
       MOUSE EVENT
    ===================================================== */

    document.addEventListener(
        "mousemove",
        function (event) {

            mouseX =
                event.clientX;

            mouseY =
                event.clientY;
        }
    );


    /* =====================================================
       TOUCH EVENT
    ===================================================== */

    document.addEventListener(
        "touchmove",
        function (event) {

            if (
                event.touches &&
                event.touches.length > 0
            ) {

                mouseX =
                    event.touches[0].clientX;

                mouseY =
                    event.touches[0].clientY;
            }

        },
        {
            passive: true
        }
    );


    /* =====================================================
       ANIMATION LOOP
    ===================================================== */

    function animate() {


        /* -------------------------------------------------
           CLEAR PREVIOUS FRAME
        ------------------------------------------------- */

        ctx.clearRect(
            0,
            0,
            window.innerWidth,
            window.innerHeight
        );


        /* -------------------------------------------------
           MOVE STICKER
        ------------------------------------------------- */

        stickerX +=
            (mouseX - stickerX) *
            STICKER_LERP;


        stickerY +=
            (mouseY - stickerY) *
            STICKER_LERP;


        sticker.style.left =
            stickerX + "px";


        sticker.style.top =
            stickerY + "px";


        /* -------------------------------------------------
           DETECT HORIZONTAL MOVEMENT
        ------------------------------------------------- */

        const dx =
            stickerX -
            previousStickerX;


        if (Math.abs(dx) > 0.3) {

            if (dx > 0) {

                targetScaleX = 1;

            } else {

                targetScaleX = -1;
            }
        }


        previousStickerX =
            stickerX;


        /* -------------------------------------------------
           SMOOTH STICKER FLIP
        ------------------------------------------------- */

        currentScaleX +=
            (
                targetScaleX -
                currentScaleX
            ) * 0.15;


        sticker.style.transform =
            `translate(-50%, -50%) scaleX(${currentScaleX})`;


        /* -------------------------------------------------
           FIRST TRAIL POINT
        ------------------------------------------------- */

        points[0].x +=
            (
                stickerX -
                points[0].x
            ) * CHAIN_LERP;


        points[0].y +=
            (
                stickerY -
                points[0].y
            ) * CHAIN_LERP;


        /* -------------------------------------------------
           MOVE OTHER TRAIL POINTS
        ------------------------------------------------- */

        for (
            let i = 1;
            i < points.length;
            i++
        ) {

            points[i].x +=
                (
                    points[i - 1].x -
                    points[i].x
                ) * CHAIN_LERP;


            points[i].y +=
                (
                    points[i - 1].y -
                    points[i].y
                ) * CHAIN_LERP;
        }


        /* -------------------------------------------------
           GLOWING THREADS
        ------------------------------------------------- */

        ctx.globalCompositeOperation =
            "lighter";


        const now =
            Date.now();


        for (
            let t = 0;
            t < THREAD_COUNT;
            t++
        ) {

            const offset =
                t * 2 - 6;


            for (
                let i = 0;
                i < points.length - 1;
                i++
            ) {

                const p1 =
                    points[i];


                const p2 =
                    points[i + 1];


                /* Dynamic rainbow color */

                const hue =
                    (
                        now * 0.05 +
                        t * 40 +
                        i * 3
                    ) % 360;


                /* Start point */

                const x1 =
                    p1.x +
                    Math.sin(
                        i * 0.3 + t
                    ) * offset;


                const y1 =
                    p1.y +
                    Math.cos(
                        i * 0.3 + t
                    ) * offset;


                /* End point */

                const x2 =
                    p2.x +
                    Math.sin(
                        (i + 1) * 0.3 + t
                    ) * offset;


                const y2 =
                    p2.y +
                    Math.cos(
                        (i + 1) * 0.3 + t
                    ) * offset;


                /* Draw line */

                ctx.beginPath();


                ctx.moveTo(
                    x1,
                    y1
                );


                ctx.lineTo(
                    x2,
                    y2
                );


                /* Rainbow color */

                ctx.strokeStyle =
                    `hsla(${hue}, 100%, 65%, 0.8)`;


                /* Thread thickness */

                ctx.lineWidth = 1.8;


                /* Glow */

                ctx.shadowBlur = 12;


                ctx.shadowColor =
                    `hsl(${hue}, 100%, 60%)`;


                ctx.stroke();
            }
        }


        /* -------------------------------------------------
           RESET CANVAS
        ------------------------------------------------- */

        ctx.globalCompositeOperation =
            "source-over";


        /* -------------------------------------------------
           NEXT FRAME
        ------------------------------------------------- */

        requestAnimationFrame(
            animate
        );
    }


    /* =====================================================
       START
    ===================================================== */

    animate();

})();