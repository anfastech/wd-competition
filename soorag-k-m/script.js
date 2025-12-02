
// ======== PARTICLES BACKGROUND ========
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

canvas.width = innerWidth;
canvas.height = innerHeight;

let particles = [];

for (let i = 0; i < 90; i++) {
    particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 2,
        dx: (Math.random() - 0.5) * 1,
        dy: (Math.random() - 0.5) * 1
    });
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        p.x += p.dx;
        p.y += p.dy;

        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;

        ctx.fillStyle = "#00eaff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });
    requestAnimationFrame(animate);
}
animate();


// FADE ON SCROLL
const fadeEls = document.querySelectorAll('.fade');

function fadeScroll() {
    fadeEls.forEach(el => {
        if (el.getBoundingClientRect().top < window.innerHeight - 70) {
            el.classList.add('show');
        }
    });
}

window.addEventListener("scroll", fadeScroll);
window.addEventListener("load", fadeScroll);

// PARTICLES CODE (already included)
