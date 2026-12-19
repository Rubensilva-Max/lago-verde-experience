// ==========================================
// LAGO VERDE EXPERIENCE
// INTERAÇÕES E ANIMAÇÕES
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

  // ELEMENTOS
  const loader = document.getElementById("loader");
  const header = document.getElementById("header");
  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");
  const hero = document.querySelector(".hero");
  const heroBg = document.querySelector(".hero-bg");

  // ==========================================
  // CARREGAMENTO
  // ==========================================

  const hideLoader = () => {
    if (loader) {
      loader.classList.add("hide");
      document.body.classList.add("loaded");
    }
  };

  window.addEventListener("load", hideLoader);

  // Segurança: não deixar o loader preso caso uma imagem demore
  setTimeout(hideLoader, 3500);

  // ==========================================
  // MENU MOBILE
  // ==========================================

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");

      menuToggle.classList.toggle("active", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      document.body.classList.toggle("menu-open", isOpen);
    });

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("menu-open");
      });
    });

    document.addEventListener("click", event => {
      if (
        nav.classList.contains("open") &&
        !nav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        nav.classList.remove("open");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("menu-open");
      }
    });
  }

  // ==========================================
  // HEADER DINÂMICO
  // ==========================================

  const updateHeader = () => {
    if (!header) return;

    header.classList.toggle("scrolled", window.scrollY > 60);
  };

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  // ==========================================
  // ANIMAÇÕES DE ENTRADA
  // ==========================================

  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px"
    });

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach(element => {
      element.classList.add("visible");
    });
  }

  // ==========================================
  // EFEITO PARALLAX NO HERO
  // ==========================================

  let ticking = false;

  const updateHero = () => {
    if (!hero || !heroBg) return;

    const scrollY = window.scrollY;
    const heroHeight = hero.offsetHeight;

    if (scrollY < heroHeight) {
      const movement = scrollY * 0.22;
      heroBg.style.transform = `translate3d(0, ${movement}px, 0) scale(1.05)`;
    }

    ticking = false;
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateHero);
      ticking = true;
    }
  }, { passive: true });

  // ==========================================
  // ANIMAÇÃO ESCALONADA DOS CARDS
  // ==========================================

  const cards = document.querySelectorAll(".food-card");

  if ("IntersectionObserver" in window) {
    const cardObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const index = Array.from(cards).indexOf(entry.target);

          entry.target.style.transitionDelay = `${index * 120}ms`;
          entry.target.classList.add("visible");

          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15
    });

    cards.forEach(card => {
      card.classList.add("reveal");
      cardObserver.observe(card);
    });
  }

  // ==========================================
  // MOVIMENTO SUAVE DAS IMAGENS
  // ==========================================

  const imageContainers = document.querySelectorAll(
    ".intro-image, .gallery-item"
  );

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    imageContainers.forEach(container => {
      const image = container.querySelector("img");

      if (!image) return;

      container.addEventListener("mousemove", event => {
        const rect = container.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        image.style.transform =
          `scale(1.06) translate(${x * 8}px, ${y * 8}px)`;
      });

      container.addEventListener("mouseleave", () => {
        image.style.transform = "";
      });
    });
  }

  // ==========================================
  // ANO AUTOMÁTICO NO RODAPÉ
  // ==========================================

  const footerYear = document.querySelector(".footer > span");

  if (footerYear) {
    footerYear.textContent =
      `© ${new Date().getFullYear()} LAGO VERDE. TODOS OS DIREITOS RESERVADOS.`;
  }

  // ==========================================
  // ACESSIBILIDADE
  // ==========================================

  if (menuToggle) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
  }

});
