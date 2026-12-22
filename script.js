(() => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#primary-navigation");

  if (!toggle || !nav) return;

  const closeMenu = () => {
    toggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  };

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    nav.classList.toggle("is-open", !expanded);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 620) closeMenu();
  });


  // Lightweight ambient particles and a custom cursor for fine-pointer devices.
  const canvas = document.querySelector(".particle-field");
  const context = canvas && canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (canvas && context && !reduceMotion) {
    let width = 0;
    let height = 0;
    let particles = [];
    let frame = 0;
    const count = Math.min(65, Math.floor(window.innerWidth / 20));
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width, y: Math.random() * height,
        radius: .6 + Math.random() * 1.5,
        speed: .12 + Math.random() * .32,
        phase: Math.random() * Math.PI * 2
      }));
    };
    const draw = () => {
      context.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        p.y -= p.speed;
        p.phase += .008;
        p.x += Math.sin(p.phase) * .12;
        if (p.y < -5) { p.y = height + 5; p.x = Math.random() * width; }
        context.beginPath();
        context.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        context.fillStyle = "rgba(100, 213, 255, .58)";
        context.shadowBlur = 9;
        context.shadowColor = "#258dff";
        context.fill();
      });
      context.shadowBlur = 0;
      frame = window.requestAnimationFrame(draw);
    };
    resize();
    draw();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) window.cancelAnimationFrame(frame);
      else if (!document.hidden) draw();
    });
  }

  if (finePointer && !reduceMotion) {
    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");
    if (dot && ring) {
      let x = -100, y = -100, ringX = x, ringY = y;
      document.body.classList.add("cursor-ready");
      window.addEventListener("pointermove", (event) => {
        x = event.clientX;
        y = event.clientY;
        dot.style.transform = `translate3d(${x - 2.5}px, ${y - 2.5}px, 0)`;
      }, { passive: true });
      const follow = () => {
        ringX += (x - ringX) * .18;
        ringY += (y - ringY) * .18;
        ring.style.transform = `translate3d(${ringX - 17}px, ${ringY - 17}px, 0)`;
        window.requestAnimationFrame(follow);
      };
      follow();
      document.querySelectorAll("a, button, .project-row").forEach((item) => {
        item.addEventListener("pointerenter", () => document.body.classList.add("cursor-hover"));
        item.addEventListener("pointerleave", () => document.body.classList.remove("cursor-hover"));
      });
    }
  }

})();