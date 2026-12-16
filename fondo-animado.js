(() => {
    const canvas = document.createElement("canvas");
    canvas.id = "synthwave-background";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);

    const context = canvas.getContext("2d");
    if (!context) {
        canvas.remove();
        return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const colors = ["#ff2d95", "#00e5ff", "#9b1fff", "#ff7a59"];
    const cubeVertices = [
        [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
    ];
    const cubeEdges = [
        [0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6],
        [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]
    ];
    const cubes = [];
    let width = 0;
    let height = 0;
    let gridOffset = 0;
    let pointerX = 0;
    let pointerY = 0;
    let previousFrame = 0;
    let animationFrame = 0;

    function random(min, max) {
        return Math.random() * (max - min) + min;
    }

    function resizeCanvas() {
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * pixelRatio;
        canvas.height = height * pixelRatio;
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    function createCube(anywhere = false) {
        const depth = random(0.2, 1);
        return {
            x: random(0, width),
            y: anywhere ? random(0, height) : height + 80,
            size: 8 + depth * 28,
            depth,
            rotationX: random(0, Math.PI * 2),
            rotationY: random(0, Math.PI * 2),
            spinX: random(-0.012, 0.012),
            spinY: random(-0.015, 0.015),
            color: colors[Math.floor(random(0, colors.length))]
        };
    }

    function drawGrid(speed) {
        const horizon = height * 0.62;
        const centerX = width / 2;
        const rows = 14;
        const glow = context.createLinearGradient(0, horizon - 80, 0, horizon + 20);
        glow.addColorStop(0, "rgba(230, 0, 115, 0)");
        glow.addColorStop(1, "rgba(230, 0, 115, 0.18)");
        context.fillStyle = glow;
        context.fillRect(0, horizon - 80, width, 100);
        context.lineWidth = 1;

        gridOffset = (gridOffset + 0.004 * speed) % 1;
        for (let row = 0; row < rows; row++) {
            const depth = (row + gridOffset) / rows;
            const y = horizon + Math.pow(depth, 2.2) * (height - horizon);
            context.strokeStyle = `rgba(255, 77, 166, ${0.05 + depth * 0.35})`;
            context.beginPath();
            context.moveTo(0, y);
            context.lineTo(width, y);
            context.stroke();
        }

        const columns = 24;
        for (let column = 0; column <= columns; column++) {
            const bottomX = centerX + (column - columns / 2) * (width / columns) * 2.2;
            const gradient = context.createLinearGradient(0, horizon, 0, height);
            gradient.addColorStop(0, "rgba(255, 77, 166, 0)");
            gradient.addColorStop(1, "rgba(255, 77, 166, 0.35)");
            context.strokeStyle = gradient;
            context.beginPath();
            context.moveTo(centerX + (bottomX - centerX) * 0.04, horizon);
            context.lineTo(bottomX, height);
            context.stroke();
        }
    }

    function drawCubes(speed) {
        cubes.forEach((cube, index) => {
            cube.y -= (0.15 + cube.depth * 0.5) * speed;
            cube.rotationX += cube.spinX * speed;
            cube.rotationY += cube.spinY * speed;

            if (cube.y < -80) {
                cubes[index] = createCube();
                return;
            }

            const x = cube.x + pointerX * cube.depth * 40;
            const y = cube.y + pointerY * cube.depth * 25;
            const cosX = Math.cos(cube.rotationX);
            const sinX = Math.sin(cube.rotationX);
            const cosY = Math.cos(cube.rotationY);
            const sinY = Math.sin(cube.rotationY);
            const points = cubeVertices.map(([vertexX, vertexY, vertexZ]) => {
                const rotatedX = vertexX * cosY + vertexZ * sinY;
                const rotatedZ = -vertexX * sinY + vertexZ * cosY;
                const projectedY = vertexY * cosX - rotatedZ * sinX;
                const depth = vertexY * sinX + rotatedZ * cosX;
                const perspective = 4 / (4 + depth);
                return [
                    x + rotatedX * cube.size * perspective,
                    y + projectedY * cube.size * perspective
                ];
            });

            context.save();
            context.globalAlpha = 0.12 + cube.depth * 0.35;
            context.strokeStyle = cube.color;
            context.lineWidth = 1 + cube.depth * 0.8;
            if (cube.depth > 0.7) {
                context.shadowColor = cube.color;
                context.shadowBlur = 8;
            }
            context.beginPath();
            cubeEdges.forEach(([start, end]) => {
                context.moveTo(points[start][0], points[start][1]);
                context.lineTo(points[end][0], points[end][1]);
            });
            context.stroke();
            context.restore();
        });
    }

    function draw(timestamp = 0) {
        animationFrame = 0;
        if (document.hidden) return;

        const frameScale = previousFrame ? Math.min((timestamp - previousFrame) / 16.67, 2) : 1;
        previousFrame = timestamp;
        const speed = reducedMotion.matches ? 0 : frameScale;
        const sky = context.createRadialGradient(
            width / 2, height * 0.45, 0,
            width / 2, height * 0.45, Math.max(width, height) * 0.7
        );
        sky.addColorStop(0, "#1c0b30");
        sky.addColorStop(1, "#000000");
        context.fillStyle = sky;
        context.fillRect(0, 0, width, height);
        drawCubes(speed);
        drawGrid(speed);
        animationFrame = window.requestAnimationFrame(draw);
    }

    resizeCanvas();
    for (let index = 0; index < 28; index++) cubes.push(createCube(true));
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("pointermove", (event) => {
        pointerX = (event.clientX / width) * 2 - 1;
        pointerY = (event.clientY / height) * 2 - 1;
    }, { passive: true });
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden && !animationFrame) {
            previousFrame = 0;
            animationFrame = window.requestAnimationFrame(draw);
        }
    });
    animationFrame = window.requestAnimationFrame(draw);
})();
