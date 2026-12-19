
/* =====================================================
   LAGO VERDE EXPERIENCE
   CINEMATIC SCROLL SYSTEM — V3
   Three.js + GSAP + ScrollTrigger
===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const isMobile = window.innerWidth <= 768;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const $ = (selector, parent = document) =>
    parent.querySelector(selector);

  const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

  let heroRenderer;
  let heroScene;
  let heroCamera;
  let heroParticles;
  let heroAnimation;

  let objectRenderer;
  let objectScene;
  let objectCamera;
  let flowerGroup;
  let objectAnimation;

  let experienceStarted = false;

  /* =====================================================
     1. LOADER
  ===================================================== */

  const loader = $(".loader");

  document.body.classList.add("loading");

  function startExperience() {
    if (experienceStarted) return;
    experienceStarted = true;

    createHeroParticles();
    create3DObject();

    if (!window.gsap || !window.ScrollTrigger || reduceMotion) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    gsapAnimations();
    cinematicScroll();
  }

  function finishLoading() {
    if (window.gsap && loader) {
      gsap.to(loader, {
        opacity: 0,
        duration: 1,
        delay: 0.4,
        ease: "power2.inOut",
        onComplete: () => {
          loader.style.display = "none";
          document.body.classList.remove("loading");
          startExperience();
        }
      });
    } else {
      if (loader) loader.style.display = "none";
      document.body.classList.remove("loading");
      startExperience();
    }
  }

  if (document.readyState === "complete") {
    finishLoading();
  } else {
    window.addEventListener("load", finishLoading, {
      once: true
    });
  }

  /* =====================================================
     2. MENU MOBILE
  ===================================================== */

  const menuToggle = $(".menu-toggle");
  const nav = $(".nav");

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      menuToggle.classList.toggle("active");
      nav.classList.toggle("open");

      menuToggle.setAttribute(
        "aria-expanded",
        nav.classList.contains("open")
      );
    });

    $$("a", nav).forEach(link => {
      link.addEventListener("click", () => {
        menuToggle.classList.remove("active");
        nav.classList.remove("open");

        menuToggle.setAttribute(
          "aria-expanded",
          "false"
        );
      });
    });
  }

  /* =====================================================
     3. HEADER DINÂMICO
  ===================================================== */

  const header = $(".header");

  function updateHeader() {
    if (!header) return;

    header.classList.toggle(
      "scrolled",
      window.scrollY > 70
    );
  }

  window.addEventListener("scroll", updateHeader, {
    passive: true
  });

  updateHeader();

  /* =====================================================
     4. NAVEGAÇÃO SUAVE
  ===================================================== */

  $$('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = $(targetId);

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start"
      });
    });
  });

  /* =====================================================
     5. PARTÍCULAS 3D DO HERO
  ===================================================== */

  function createHeroParticles() {
    const canvas = $("#heroCanvas");

    if (!canvas || !window.THREE) return;

    heroScene = new THREE.Scene();

    heroCamera = new THREE.PerspectiveCamera(
      60,
      canvas.clientWidth / canvas.clientHeight || 1,
      0.1,
      100
    );

    heroCamera.position.z = 9;

    heroRenderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobile
    });

    heroRenderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio,
        isMobile ? 1.25 : 1.7
      )
    );

    const particleCount = isMobile ? 180 : 420;

    const positions = new Float32Array(
      particleCount * 3
    );

    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] =
        (Math.random() - 0.5) * 22;

      positions[i * 3 + 1] =
        (Math.random() - 0.5) * 14;

      positions[i * 3 + 2] =
        (Math.random() - 0.5) * 10;

      sizes[i] = Math.random() * 2.5 + 0.5;
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    geometry.setAttribute(
      "size",
      new THREE.BufferAttribute(sizes, 1)
    );

    const material = new THREE.PointsMaterial({
      color: 0xd7bd83,
      size: isMobile ? 0.045 : 0.065,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    heroParticles = new THREE.Points(
      geometry,
      material
    );

    heroScene.add(heroParticles);

    resizeHero();

    function animateHero() {
      heroAnimation = requestAnimationFrame(
        animateHero
      );

      heroParticles.rotation.y += 0.00035;
      heroParticles.rotation.x += 0.00015;

      heroRenderer.render(
        heroScene,
        heroCamera
      );
    }

    animateHero();
  }

  function resizeHero() {
    const canvas = $("#heroCanvas");

    if (!canvas || !heroRenderer || !heroCamera) {
      return;
    }

    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;

    heroCamera.aspect = width / height;
    heroCamera.updateProjectionMatrix();

    heroRenderer.setSize(width, height, false);
  }

  /* =====================================================
     6. OBJETO ORGÂNICO 3D
  ===================================================== */

  function create3DObject() {
    const canvas = $("#objectCanvas");

    if (!canvas || !window.THREE) return;

    objectScene = new THREE.Scene();

    objectCamera = new THREE.PerspectiveCamera(
      38,
      canvas.clientWidth / canvas.clientHeight || 1,
      0.1,
      100
    );

    objectCamera.position.set(0, 0, 8);

    objectRenderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobile
    });

    objectRenderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio,
        isMobile ? 1.25 : 1.7
      )
    );

    objectRenderer.outputEncoding = THREE.sRGBEncoding;

    flowerGroup = new THREE.Group();

    const goldMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xb99a60,
      metalness: 0.55,
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.2,
      side: THREE.DoubleSide
    });

    const greenMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x164b37,
      metalness: 0.15,
      roughness: 0.32,
      clearcoat: 0.8,
      side: THREE.DoubleSide
    });

    const petalGeometry = new THREE.SphereGeometry(
      1,
      32,
      24
    );

    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2;

      const petal = new THREE.Mesh(
        petalGeometry,
        i % 2 === 0
          ? goldMaterial
          : greenMaterial
      );

      petal.scale.set(0.42, 1.15, 0.19);

      petal.position.set(
        Math.cos(angle) * 0.65,
        Math.sin(angle) * 0.65,
        0
      );

      petal.rotation.z = angle - Math.PI / 2;

      flowerGroup.add(petal);
    }

    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 32, 32),
      new THREE.MeshPhysicalMaterial({
        color: 0xd5b879,
        metalness: 0.75,
        roughness: 0.2,
        clearcoat: 1
      })
    );

    flowerGroup.add(center);

    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(1, 24, 18),
        greenMaterial
      );

      const angle = (i / 5) * Math.PI * 2;

      leaf.scale.set(0.25, 0.85, 0.12);

      leaf.position.set(
        Math.cos(angle) * 1.4,
        Math.sin(angle) * 1.4,
        -0.3
      );

      leaf.rotation.z = angle - Math.PI / 2;

      flowerGroup.add(leaf);
    }

    objectScene.add(flowerGroup);

    objectScene.add(
      new THREE.AmbientLight(0xffffff, 1.1)
    );

    const keyLight = new THREE.PointLight(
      0xffd99a,
      2.5,
      20
    );

    keyLight.position.set(3, 4, 5);
    objectScene.add(keyLight);

    const greenLight = new THREE.PointLight(
      0x2e7650,
      2,
      20
    );

    greenLight.position.set(-4, -2, 3);
    objectScene.add(greenLight);

    resizeObject();

    function animateObject() {
      objectAnimation = requestAnimationFrame(
        animateObject
      );

      flowerGroup.rotation.y += 0.003;
      flowerGroup.rotation.z += 0.0015;

      flowerGroup.position.y =
        Math.sin(Date.now() * 0.0008) * 0.13;

      objectRenderer.render(
        objectScene,
        objectCamera
      );
    }

    animateObject();
  }

  function resizeObject() {
    const canvas = $("#objectCanvas");

    if (
      !canvas ||
      !objectRenderer ||
      !objectCamera
    ) {
      return;
    }

    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || 500;

    objectCamera.aspect = width / height;
    objectCamera.updateProjectionMatrix();

    objectRenderer.setSize(width, height, false);
  }

  /* =====================================================
     7. INTRODUÇÃO GSAP
  ===================================================== */

  function gsapAnimations() {
    const heroTitle = $(".hero h1");
    const heroText = $(".hero p");
    const heroButtons = $(".hero .hero-buttons");

    const intro = gsap.timeline({
      defaults: {
        ease: "power3.out"
      }
    });

    if (heroTitle) {
      intro.from(heroTitle, {
        y: 100,
        opacity: 0,
        duration: 1.4,
        delay: 0.15
      });
    }

    if (heroText) {
      intro.from(heroText, {
        y: 35,
        opacity: 0,
        duration: 1
      }, "-=0.8");
    }

    if (heroButtons) {
      intro.from(heroButtons, {
        y: 25,
        opacity: 0,
        duration: 0.8
      }, "-=0.6");
    }

    if (header) {
      gsap.from(header, {
        y: -50,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
      });
    }

    const heroImage = $(".hero-image");

    if (heroImage) {
      gsap.fromTo(
        heroImage,
        {
          scale: 1.18
        },
        {
          scale: 1,
          duration: 2.2,
          ease: "power2.out"
        }
      );
    }
  }

  /* =====================================================
     8. SISTEMA CINEMATOGRÁFICO DE ROLAGEM
  ===================================================== */

  function cinematicScroll() {

    /* MANIFESTO */

    const manifesto = $(".manifesto");

    if (manifesto) {
      const content = $(".manifesto-content", manifesto);

      if (content) {
        gsap.from(content, {
          y: 100,
          opacity: 0,
          duration: 1.3,
          ease: "power3.out",
          scrollTrigger: {
            trigger: manifesto,
            start: "top 75%",
            once: true
          }
        });
      }

      gsap.fromTo(
        manifesto,
        {
          backgroundColor: "#0B402F"
        },
        {
          backgroundColor: "#0A3528",
          scrollTrigger: {
            trigger: manifesto,
            start: "top top",
            end: "bottom top",
            scrub: 1
          }
        }
      );
    }

    /* NATUREZA — PARALLAX */

    const nature = $(".nature");
    const natureImage = $(".nature-image img");

    if (nature && natureImage) {
      gsap.fromTo(
        natureImage,
        {
          scale: 1.3,
          yPercent: -8
        },
        {
          scale: 1,
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: nature,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.3
          }
        }
      );

      const natureContent = $(".nature-content");

      if (natureContent) {
        gsap.from(natureContent, {
          y: 100,
          opacity: 0,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: nature,
            start: "top 70%",
            once: true
          }
        });
      }
    }

    /* FLOR 3D */

    const objectSection = $(".object-scene");

    if (objectSection) {
      const objectText = $$(
        ".object-copy h2, .object-copy p",
        objectSection
      );

      if (objectText.length) {
        gsap.from(objectText, {
          y: 65,
          opacity: 0,
          duration: 1.1,
          stagger: 0.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: objectSection,
            start: "top 70%",
            once: true
          }
        });
      }

      if (flowerGroup) {
        gsap.to(flowerGroup.rotation, {
          y: Math.PI * 2,
          scrollTrigger: {
            trigger: objectSection,
            start: "top bottom",
            end: "bottom top",
            scrub: 2
          }
        });

        gsap.to(flowerGroup.scale, {
          x: 1.12,
          y: 1.12,
          z: 1.12,
          ease: "none",
          scrollTrigger: {
            trigger: objectSection,
            start: "top 80%",
            end: "center center",
            scrub: 1.5
          }
        });
      }
    }

    /* GASTRONOMIA */

    const gastronomy = $(".gastronomy");

    if (gastronomy) {
      const heading = $(".food-heading", gastronomy);
      const cards = $$(".food-item", gastronomy);

      if (heading) {
        gsap.from(heading, {
          y: 80,
          opacity: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: heading,
            start: "top 80%",
            once: true
          }
        });
      }

      cards.forEach((card, index) => {
        gsap.from(card, {
          y: 100,
          opacity: 0,
          scale: 0.94,
          duration: 1.1,
          delay: index * 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            once: true
          }
        });

        const image = $("img", card);

        if (image) {
          gsap.fromTo(
            image,
            {
              scale: 1.18
            },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: 1
              }
            }
          );
        }
      });
    }

    /* CENA FINAL */

    const finalScene = $(".final-scene");
    const finalImage = $(".final-image");

    if (finalScene) {
      if (finalImage) {
        gsap.fromTo(
          finalImage,
          {
            scale: 1.25,
            yPercent: -5
          },
          {
            scale: 1.05,
            yPercent: 5,
            ease: "none",
            scrollTrigger: {
              trigger: finalScene,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.5
            }
          }
        );
      }

      const finalContent = $(".final-content");

      if (finalContent) {
        gsap.from(finalContent, {
          y: 90,
          opacity: 0,
          duration: 1.3,
          ease: "power3.out",
          scrollTrigger: {
            trigger: finalScene,
            start: "top 70%",
            once: true
          }
        });
      }
    }

    /* CONTATO */

    const contact = $(".contact");

    if (contact) {
      const elements = $$(
        ".contact h2, .contact > p, .contact-button",
        contact
      );

      gsap.from(elements, {
        y: 65,
        opacity: 0,
        duration: 1,
        stagger: 0.16,
        ease: "power3.out",
        scrollTrigger: {
          trigger: contact,
          start: "top 75%",
          once: true
        }
      });
    }

    /* =================================================
       TRANSIÇÕES CINEMATOGRÁFICAS ENTRE CENAS
    ================================================= */

    const scenes = $$(".scene");

    scenes.forEach((scene, index) => {
      if (index === 0) return;

      const previousScene = scenes[index - 1];

      // Progresso visual da cena atual
      gsap.set(scene, {
        "--scene-progress": 0
      });

      gsap.to(scene, {
        "--scene-progress": 1,
        ease: "none",
        scrollTrigger: {
          trigger: scene,
          start: "top 85%",
          end: "top 15%",
          scrub: 1.2
        }
      });

      // Saída gradual do conteúdo anterior
      if (previousScene) {
        const previousContent = $(
          ".hero-content, .manifesto-content, .nature-content, .object-copy, .food-heading, .final-content",
          previousScene
        );

        if (previousContent) {
          gsap.to(previousContent, {
            y: -45,
            opacity: 0.45,
            ease: "none",
            scrollTrigger: {
              trigger: scene,
              start: "top 90%",
              end: "top 20%",
              scrub: 1.2
            }
          });
        }
      }

      // Profundidade da imagem de cada cena
      const visualLayers = $(
        ".hero-image, .nature-image, .final-image",
        scene
      );

      if (visualLayers) {
        gsap.fromTo(
          visualLayers,
          {
            scale: 1.12
          },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: scene,
              start: "top bottom",
              end: "center center",
              scrub: 1.3
            }
          }
        );
      }
    });

    ScrollTrigger.refresh();
  }

  /* =====================================================
     9. MOVIMENTO DO MOUSE NO DESKTOP
  ===================================================== */

  if (!isMobile && !reduceMotion) {
    const hero = $(".hero");

    if (hero) {
      hero.addEventListener("mousemove", event => {
        const rect = hero.getBoundingClientRect();

        const x =
          (event.clientX - rect.left) / rect.width - 0.5;

        const y =
          (event.clientY - rect.top) / rect.height - 0.5;

        const image = $(".hero-image", hero);

        if (image) {
          image.style.transform =
            `scale(1.04) translate(${x * -12}px, ${y * -12}px)`;
        }
      });

      hero.addEventListener("mouseleave", () => {
        const image = $(".hero-image", hero);

        if (image) image.style.transform = "";
      });
    }
  }

  /* =====================================================
     10. ANO AUTOMÁTICO
  ===================================================== */

  $$("[data-year]").forEach(element => {
    element.textContent = new Date().getFullYear();
  });

  /* =====================================================
     11. REDIMENSIONAMENTO
  ===================================================== */

  let resizeTimeout;

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout);

    resizeTimeout = setTimeout(() => {
      resizeHero();
      resizeObject();

      if (window.ScrollTrigger) {
        ScrollTrigger.refresh();
      }
    }, 180);
  });

});
