document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const isFinePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;

  // Dynamic footer year
  const yearElement = document.getElementById("year");
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // Hero masked headline entrance
  const heroTitle = document.getElementById("heroTitle");
  if (heroTitle) {
    if (prefersReducedMotion) {
      heroTitle.classList.add("is-revealed");
    } else {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          heroTitle.classList.add("is-revealed");
        });
      });
    }
  }

  // Mobile navigation
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  const closeMenu = () => {
    if (!navLinks || !menuToggle) return;
    navLinks.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  };

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      document.body.classList.toggle("menu-open", isOpen);
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  // Scroll-triggered reveals
  const revealElements = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => {
      element.classList.add("is-visible");
    });
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -36px 0px"
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  }

  // SVG stroke-draw entrance for geometric line-art illustrations
  const svgDrawGroups = document.querySelectorAll(".svg-draw");

  if (!prefersReducedMotion && "IntersectionObserver" in window && svgDrawGroups.length) {
    const prepareSvg = (svg) => {
      const shapes = svg.querySelectorAll("path, rect, line, circle");
      const prepared = [];

      shapes.forEach((shape, index) => {
        if (shape.hasAttribute("stroke-dasharray")) return;
        if (!shape.getAttribute("stroke") || shape.getAttribute("stroke") === "none") return;
        if (typeof shape.getTotalLength !== "function") return;

        let length = 0;
        try {
          length = shape.getTotalLength();
        } catch {
          return;
        }

        if (!length || !Number.isFinite(length)) return;

        shape.style.strokeDasharray = `${length}`;
        shape.style.strokeDashoffset = `${length}`;
        shape.style.transitionDelay = `${index * 65}ms`;
        prepared.push(shape);
      });

      return prepared;
    };

    const svgMap = new Map();
    svgDrawGroups.forEach((svg) => {
      svgMap.set(svg, prepareSvg(svg));
    });

    const svgObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const shapes = svgMap.get(entry.target) || [];
            requestAnimationFrame(() => {
              shapes.forEach((shape) => {
                shape.style.strokeDashoffset = "0";
              });
            });
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.25,
        rootMargin: "0px 0px -20px 0px"
      }
    );

    svgDrawGroups.forEach((svg) => svgObserver.observe(svg));
  }

  // Active navigation link observer
  const sections = document.querySelectorAll("main section[id]");
  const navigationLinks = document.querySelectorAll(".nav-links a");

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const currentId = entry.target.id;

            navigationLinks.forEach((link) => {
              const isActive = link.getAttribute("href") === `#${currentId}`;
              link.classList.toggle("is-active", isActive);

              if (isActive) {
                link.setAttribute("aria-current", "location");
              } else {
                link.removeAttribute("aria-current");
              }
            });
          }
        });
      },
      {
        threshold: 0,
        rootMargin: "-25% 0px -65% 0px"
      }
    );

    sections.forEach((section) => {
      sectionObserver.observe(section);
    });
  }

  // Batched scroll UI updates: header state, progress bar & gentle parallax
  const header = document.querySelector(".site-header");
  const progressBar = document.querySelector(".scroll-progress span");
  const heroCard = document.getElementById("heroCard");
  const aboutFrame = document.querySelector(".about-visual-frame");

  let scrollTicking = false;

  const updateOnScroll = () => {
    scrollTicking = false;
    const scrollY = window.scrollY;

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 40);
    }

    if (progressBar) {
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        scrollableHeight > 0 ? Math.min(100, (scrollY / scrollableHeight) * 100) : 0;
      progressBar.style.width = `${progress}%`;
    }

    if (prefersReducedMotion) return;

    if (heroCard) {
      const offset = Math.max(-28, Math.min(34, scrollY * 0.055));
      heroCard.style.setProperty("--py", `${offset.toFixed(1)}px`);
    }

    if (aboutFrame) {
      const rect = aboutFrame.getBoundingClientRect();
      const viewportCenter = window.innerHeight * 0.5;
      const elementCenter = rect.top + rect.height * 0.5;
      const delta = (elementCenter - viewportCenter) / window.innerHeight;
      const shift = Math.max(-20, Math.min(20, delta * -28));
      aboutFrame.style.setProperty("--py", `${shift.toFixed(1)}px`);
    }
  };

  const requestScrollUpdate = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateOnScroll);
    }
  };

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  updateOnScroll();

  // Desktop pointer tilt + radial sheen on hero card and work cards
  if (isFinePointer && !prefersReducedMotion) {
    const heroVisual = document.getElementById("heroVisual");
    if (heroVisual && heroCard) {
      heroVisual.addEventListener("pointermove", (event) => {
        const rect = heroVisual.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * 9;
        const rotateX = (0.5 - y) * 9;

        heroCard.style.setProperty("--rx", `${rotateX.toFixed(2)}deg`);
        heroCard.style.setProperty("--ry", `${rotateY.toFixed(2)}deg`);
        heroCard.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
        heroCard.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
      });

      heroVisual.addEventListener("pointerleave", () => {
        heroCard.style.setProperty("--rx", "0deg");
        heroCard.style.setProperty("--ry", "0deg");
      });
    }

    const workArts = document.querySelectorAll(".work-card .work-art");
    workArts.forEach((art) => {
      art.addEventListener("pointermove", (event) => {
        const rect = art.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        art.style.setProperty("--gx", `${x.toFixed(1)}%`);
        art.style.setProperty("--gy", `${y.toFixed(1)}%`);
      });
    });
  }

  // Copy email address micro-interaction
  const copyBtn = document.getElementById("copyEmailBtn");
  const copyStatus = document.getElementById("copyStatus");

  if (copyBtn) {
    const label = copyBtn.querySelector(".copy-label");
    let resetTimer;

    const fallbackCopy = (text) => {
      const input = document.createElement("textarea");
      input.value = text;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      const succeeded = document.execCommand("copy");
      document.body.removeChild(input);
      return succeeded;
    };

    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "9shila@gmail.com";
      let copied = false;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          copied = true;
        } else {
          copied = fallbackCopy(email);
        }
      } catch {
        copied = fallbackCopy(email);
      }

      if (!copied) return;

      clearTimeout(resetTimer);
      copyBtn.classList.add("is-copied");
      if (label) label.textContent = "Copied";
      if (copyStatus) copyStatus.textContent = `${email} copied to clipboard.`;

      resetTimer = setTimeout(() => {
        copyBtn.classList.remove("is-copied");
        if (label) label.textContent = "Copy";
        if (copyStatus) copyStatus.textContent = "";
      }, 2200);
    });
  }
});
