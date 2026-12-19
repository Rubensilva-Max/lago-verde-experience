/* =====================================================
   LAGO VERDE EXPERIENCE
   SISTEMA COMPLETO DE ANIMAÇÕES
   GSAP + SCROLLTRIGGER + THREE.JS
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

  const isMobile = window.innerWidth <= 768;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let heroRenderer;
  let heroScene;
  let heroCamera;
  let heroParticles;

  let objectRenderer;
  let objectScene;
  let objectCamera;
  let flowerGroup;

  let animationStarted = false;

  /* =====================================================
     1. LOADER
  ===================================================== */

  const loader = document.querySelector(".loader");

  document.body.classList.add("loading");

  function finishLoading() {

    if (animationStarted) return;
    animationStarted = true;

    if (window.gsap && loader) {

      gsap.to(loader, {
        opacity: 0,
        duration: 1,
        delay: 0.3,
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

  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");

  if (menuToggle && nav) {

    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.addEventListener("click", () => {

      menuToggle.classList.toggle("active");
      nav.classList.toggle("open");

      const isOpen = nav.classList.contains("open");

      menuToggle.setAttribute("aria-expanded", isOpen);
    });

    nav.querySelectorAll("a").forEach(link => {

      link.addEventListener("click", () => {

        menuToggle.classList.remove("active");
        nav.classList.remove("open");

        menuToggle.setAttribute("aria-expanded", "false");

      });

    });

  }

  /* =====================================================
     3. HEADER DINÂMICO
  ===================================================== */

  const header = document.querySelector(".header");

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

  document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", event => {

      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start"
      });

    });

  });

  /* =====================================================
     5. INICIALIZAÇÃO
  ===================================================== */

  function startExperience() {

    createHeroParticles();
    create3DObject();

    if (
      !window.gsap ||
      !window.ScrollTrigger ||
      reduceMotion
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    startHeroAnimations();
    startScrollAnimations();

    setTimeout(() => {
      ScrollTrigger.refresh();
    }, 500);

  }

  /* =====================================================
     6. PARTÍCULAS DO HERO
  ===================================================== */

  function createHeroParticles() {

    const canvas = document.querySelector("#heroCanvas");

    if (!canvas || !window.THREE) return;

    heroScene = new THREE.Scene();

    heroCamera = new THREE.PerspectiveCamera(
      60,
      1,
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
      Math.min(window.devicePixelRatio, isMobile ? 1.25 : 1.7)
    );

    resizeHero();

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

    function animateHero() {

      requestAnimationFrame(animateHero);

      if (!reduceMotion) {

        heroParticles.rotation.y += 0.00035;
        heroParticles.rotation.x += 0.00015;

      }

      heroRenderer.render(
        heroScene,
        heroCamera
      );

    }

    animateHero();

  }

  function resizeHero() {

    const canvas = document.querySelector("#heroCanvas");

    if (!canvas || !heroRenderer || !heroCamera) return;

    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;

    heroCamera.aspect = width / height;
    heroCamera.updateProjectionMatrix();

    heroRenderer.setSize(width, height);

  }

  /* =====================================================
     7. FLOR 3D — VERSÃO CORRIGIDA
  ===================================================== */

  function create3DObject() {

    const canvas = document.querySelector("#objectCanvas");

    if (!canvas || !window.THREE) return;

    objectScene = new THREE.Scene();

    objectCamera = new THREE.PerspectiveCamera(
      38,
      1,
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
      Math.min(window.devicePixelRatio, isMobile ? 1.25 : 1.7)
    );

    objectRenderer.outputEncoding = THREE.sRGBEncoding;

    resizeObject();

    flowerGroup = new THREE.Group();

    /* Materiais */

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

    /* Pétalas */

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

      petal.scale.set(0.48, 1.12, 0.20);

      petal.position.set(
        Math.cos(angle) * 0.62,
        Math.sin(angle) * 0.62,
        0
      );

      petal.rotation.z = angle - Math.PI / 2;

      flowerGroup.add(petal);

    }

    /* Centro da flor */

    const center = new THREE.Mesh(

      new THREE.SphereGeometry(
        0.46,
        32,
        32
      ),

      new THREE.MeshPhysicalMaterial({

        color: 0xd5b879,
        metalness: 0.75,
        roughness: 0.2,
        clearcoat: 1

      })

    );

    flowerGroup.add(center);

    /* Folhas */

    for (let i = 0; i < 5; i++) {

      const leaf = new THREE.Mesh(

        new THREE.SphereGeometry(
          1,
          24,
          18
        ),

        greenMaterial

      );

      const angle = (i / 5) * Math.PI * 2;

      leaf.scale.set(0.25, 0.85, 0.12);

      leaf.position.set(
        Math.cos(angle) * 1.35,
        Math.sin(angle) * 1.35,
        -0.3
      );

      leaf.rotation.z = angle - Math.PI / 2;

      flowerGroup.add(leaf);

    }

    /* Orientação frontal fixa */

    flowerGroup.rotation.set(0, 0, 0);

    flowerGroup.scale.set(0.85, 0.85, 0.85);

    objectScene.add(flowerGroup);

    /* Iluminação */

    const ambient = new THREE.AmbientLight(
      0xffffff,
      1.1
    );

    objectScene.add(ambient);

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

    /* Movimento delicado sem virar de lado */

    function animateObject() {

      requestAnimationFrame(animateObject);

      const time = Date.now() * 0.001;

      if (!reduceMotion) {

        flowerGroup.rotation.z += 0.0015;

        flowerGroup.rotation.x =
          Math.sin(time * 0.5) * 0.06;

        flowerGroup.position.y =
          Math.sin(time * 0.8) * 0.12;

      }

      objectRenderer.render(
        objectScene,
        objectCamera
      );

    }

    animateObject();

  }

  function resizeObject() {

    const canvas = document.querySelector("#objectCanvas");

    if (!canvas || !objectRenderer || !objectCamera) return;

    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || 500;

    objectCamera.aspect = width / height;
    objectCamera.updateProjectionMatrix();

    objectRenderer.setSize(width, height);

  }

  /* =====================================================
     8. ANIMAÇÕES DE ENTRADA
  ===================================================== */

  function startHeroAnimations() {

    const heroTitle = document.querySelector(".hero h1");
    const heroText = document.querySelector(".hero p");

    const heroButtons = document.querySelector(
      ".hero .hero-buttons"
    );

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

    const heroImage = document.querySelector(
      ".hero-image"
    );

    if (heroImage) {

      gsap.fromTo(

        heroImage,

        { scale: 1.18 },

        {
          scale: 1,
          duration: 2.2,
          ease: "power2.out"
        }

      );

    }

  }

  /* =====================================================
     9. ANIMAÇÕES CINEMATOGRÁFICAS DE ROLAGEM
  ===================================================== */

  function startScrollAnimations() {

    const sections = [
      ".manifesto",
      ".nature",
      ".object-scene",
      ".gastronomy",
      ".final-scene",
      ".contact"
    ];

    /* Títulos */

    sections.forEach(selector => {

      document.querySelectorAll(selector).forEach(section => {

        const title = section.querySelector("h2");

        if (!title) return;

        gsap.fromTo(

          title,

          {
            opacity: 0,
            y: 65,
            clipPath: "inset(0 0 100% 0)"
          },

          {
            opacity: 1,
            y: 0,
            clipPath: "inset(0 0 0% 0)",
            duration: 1.2,
            ease: "power4.out",

            scrollTrigger: {

              trigger: section,
              start: "top 75%",
              toggleActions: "play none none reverse"

            }

          }

        );

      });

    });

    /* Imagens com aproximação */

    document.querySelectorAll(
      ".nature img, .final-scene img"
    ).forEach(image => {

      gsap.fromTo(

        image,

        {
          scale: 1.18,
          yPercent: 4
        },

        {
          scale: 1,
          yPercent: -4,
          ease: "none",

          scrollTrigger: {

            trigger: image.closest("section") || image,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.5

          }

        }

      );

    });

    /* Movimento das cenas */

    sections.forEach(selector => {

      document.querySelectorAll(selector).forEach(section => {

        const content = section.querySelector(
          "p, .food-card, .section-content"
        );

        if (!content) return;

        gsap.fromTo(

          content,

          { y: 35 },

          {

            y: -25,
            ease: "none",

            scrollTrigger: {

              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 1

            }

          }

        );

      });

    });

    /* Flor 3D: cresce ao entrar na cena */

    const objectSection = document.querySelector(
      ".object-scene"
    );

    if (objectSection && flowerGroup) {

      gsap.fromTo(

        flowerGroup.scale,

        {
          x: 0.75,
          y: 0.75,
          z: 0.75
        },

        {
          x: 0.85,
          y: 0.85,
          z: 0.85,
          ease: "none",

          scrollTrigger: {

            trigger: objectSection,
            start: "top 85%",
            end: "center center",
            scrub: 1.5

          }

        }

      );

    }

    /* Cartões gastronômicos */

    document.querySelectorAll(".food-card").forEach(
      (card, index) => {

        gsap.fromTo(

          card,

          {

            opacity: 0,
            y: 80,
            rotateX: 7,
            scale: 0.94

          },

          {

            opacity: 1,
            y: 0,
            rotateX: 0,
            scale: 1,
            duration: 1,
            delay: index * 0.08,
            ease: "power3.out",

            scrollTrigger: {

              trigger: card,
              start: "top 90%",
              toggleActions: "play none none reverse"

            }

          }

        );

      }
    );

    /* Parágrafos */

    sections.forEach(selector => {

      document.querySelectorAll(selector).forEach(section => {

        const paragraphs = section.querySelectorAll("p");

        if (!paragraphs.length) return;

        gsap.from(paragraphs, {

          opacity: 0,
          y: 30,
          duration: 0.9,
          stagger: 0.15,
          ease: "power2.out",

          scrollTrigger: {

            trigger: section,
            start: "top 80%",
            toggleActions: "play none none reverse"

          }

        });

      });

    });

    /* Atualização das posições */

    ScrollTrigger.refresh();

  }

  /* =====================================================
     10. MOVIMENTO DO MOUSE NO DESKTOP
  ===================================================== */

  if (!isMobile && !reduceMotion) {

    const hero = document.querySelector(".hero");

    if (hero) {

      hero.addEventListener("mousemove", event => {

        const rect = hero.getBoundingClientRect();

        const x =
          (event.clientX - rect.left) / rect.width - 0.5;

        const y =
          (event.clientY - rect.top) / rect.height - 0.5;

        const image = hero.querySelector(".hero-image");

        if (image) {

          image.style.transform =
            `scale(1.04) translate(${x * -12}px, ${y * -12}px)`;

        }

      });

      hero.addEventListener("mouseleave", () => {

        const image = hero.querySelector(".hero-image");

        if (image) image.style.transform = "";

      });

    }

  }

  /* =====================================================
     11. ANO AUTOMÁTICO
  ===================================================== */

  document.querySelectorAll("[data-year]").forEach(element => {

    element.textContent = new Date().getFullYear();

  });

  /* =====================================================
     12. REDIMENSIONAMENTO
  ===================================================== */

  let resizeTimer;

  window.addEventListener("resize", () => {

    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {

      resizeHero();
      resizeObject();

      if (window.ScrollTrigger) {
        ScrollTrigger.refresh();
      }

    }, 200);

  });

});
