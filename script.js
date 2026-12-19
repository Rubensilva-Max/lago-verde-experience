/* =====================================================
   LAGO VERDE EXPERIENCE
   Animações cinematográficas + Three.js + GSAP
===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const isMobile = window.innerWidth <= 768;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* =====================================================
     1. LOADER
  ===================================================== */

  const loader = document.querySelector(".loader");

  document.body.classList.add("loading");

  window.addEventListener("load", () => {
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
  });

  /* =====================================================
     2. MENU MOBILE
  ===================================================== */

  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");

  if (menuToggle && nav) {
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
     4. SCROLL SUAVE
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
     5. EXPERIÊNCIA VISUAL
  ===================================================== */

  function startExperience() {
    createHeroParticles();
    create3DObject();

    if (!window.gsap || !window.ScrollTrigger || reduceMotion) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    gsapAnimations();
    scrollAnimations();
  }

  /* =====================================================
     6. PARTÍCULAS 3D DO HERO
  ===================================================== */

  let heroRenderer;
  let heroScene;
  let heroCamera;
  let heroParticles;
  let heroAnimation;

  function createHeroParticles() {
    const canvas = document.querySelector("#heroCanvas");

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
      Math.min(window.devicePixelRatio, isMobile ? 1.25 : 1.7)
    );

    heroRenderer.setSize(
      canvas.clientWidth || window.innerWidth,
      canvas.clientHeight || window.innerHeight
    );

    const particleCount = isMobile ? 180 : 420;

    const positions = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;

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

    heroParticles = new THREE.Points(geometry, material);

    heroScene.add(heroParticles);

    function animateHero() {
      heroAnimation = requestAnimationFrame(animateHero);

      heroParticles.rotation.y += 0.00035;
      heroParticles.rotation.x += 0.00015;

      heroRenderer.render(heroScene, heroCamera);
    }

    animateHero();

    window.addEventListener("resize", resizeHero);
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
     7. OBJETO ORGÂNICO 3D
  ===================================================== */

  let objectRenderer;
  let objectScene;
  let objectCamera;
  let flowerGroup;
  let objectAnimation;

  function create3DObject() {
    const canvas = document.querySelector("#objectCanvas");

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
      Math.min(window.devicePixelRatio, isMobile ? 1.25 : 1.7)
    );

    objectRenderer.setSize(
      canvas.clientWidth || window.innerWidth,
      canvas.clientHeight || 500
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

    // Pétalas orgânicas

    const petalGeometry = new THREE.SphereGeometry(
      1,
      32,
      24
    );

    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2;

      const petal = new THREE.Mesh(
        petalGeometry,
        i % 2 === 0 ? goldMaterial : greenMaterial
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

    // Centro da composição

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

    // Folhas laterais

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

    // Iluminação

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

    function animateObject() {
      objectAnimation = requestAnimationFrame(animateObject);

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

    window.addEventListener("resize", resizeObject);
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
     8. ANIMAÇÕES GSAP
  ===================================================== */

  function gsapAnimations() {
    const heroTitle = document.querySelector(".hero h1");
    const heroText = document.querySelector(".hero p");
    const heroButtons = document.querySelector(".hero .hero-buttons");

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

    // Entrada do menu

    if (header) {
      gsap.from(header, {
        y: -50,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
      });
    }

    // Movimento da imagem principal

    const heroImage = document.querySelector(".hero-image");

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
     9. ANIMAÇÕES DE ROLAGEM
  ===================================================== */

  function scrollAnimations() {

    // Manifesto

    const manifesto = document.querySelector(".manifesto");

    if (manifesto) {
      gsap.from(manifesto.querySelectorAll("h2, p"), {
        scrollTrigger: {
          trigger: manifesto,
          start: "top 75%"
        },
        y: 65,
        opacity: 0,
        duration: 1.1,
        stagger: 0.2,
        ease: "power3.out"
      });
    }

    // Natureza

    const nature = document.querySelector(".nature");
    const natureImage = document.querySelector(".nature img");

    if (nature && natureImage) {
      gsap.fromTo(
        natureImage,
        {
          scale: 1.25,
          y: 50
        },
        {
          scale: 1,
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: nature,
            start: "top bottom",
            end: "bottom top",
            scrub: 1
          }
        }
      );
    }

    // Cena 3D

    const objectSection = document.querySelector(".object-scene");

    if (objectSection && flowerGroup) {
      gsap.from(objectSection.querySelectorAll("h2, p"), {
        scrollTrigger: {
          trigger: objectSection,
          start: "top 70%"
        },
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.2
      });

      gsap.to(flowerGroup.rotation, {
        y: Math.PI * 2,
        scrollTrigger: {
          trigger: objectSection,
          start: "top bottom",
          end: "bottom top",
          scrub: 2
        }
      });
    }

    // Gastronomia

    const gastronomy = document.querySelector(".gastronomy");

    if (gastronomy) {
      const cards = gastronomy.querySelectorAll(".food-card");

      if (cards.length) {
        gsap.from(cards, {
          scrollTrigger: {
            trigger: gastronomy,
            start: "top 70%"
          },
          y: 90,
          opacity: 0,
          scale: 0.92,
          duration: 1,
          stagger: 0.18,
          ease: "power3.out"
        });
      }

      gsap.from(gastronomy.querySelectorAll("h2, p"), {
        scrollTrigger: {
          trigger: gastronomy,
          start: "top 80%"
        },
        y: 45,
        opacity: 0,
        duration: 0.9,
        stagger: 0.15
      });
    }

    // Cena final

    const finalScene = document.querySelector(".final-scene");

    if (finalScene) {
      gsap.from(finalScene.querySelectorAll("h2, p"), {
        scrollTrigger: {
          trigger: finalScene,
          start: "top 70%"
        },
        y: 70,
        opacity: 0,
        duration: 1.2,
        stagger: 0.2
      });
    }

    // Contato

    const contact = document.querySelector(".contact");

    if (contact) {
      gsap.from(contact.querySelectorAll("h2, p, a"), {
        scrollTrigger: {
          trigger: contact,
          start: "top 75%"
        },
        y: 45,
        opacity: 0,
        duration: 1,
        stagger: 0.15
      });
    }
  }

  /* =====================================================
     10. MOVIMENTO DO MOUSE NO DESKTOP
  ===================================================== */

  if (!isMobile && !reduceMotion) {
    const hero = document.querySelector(".hero");

    if (hero) {
      hero.addEventListener("mousemove", event => {
        const rect = hero.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        const image = hero.querySelector(".hero-image");

        if (image) {
          image.style.transform =
            `scale(1.04) translate(${x * -12}px, ${y * -12}px)`;
        }
      });

      hero.addEventListener("mouseleave", () => {
        const image = hero.querySelector(".hero-image");

        if (image) {
          image.style.transform = "";
        }
      });
    }
  }

  /* =====================================================
     11. ANO AUTOMÁTICO NO RODAPÉ
  ===================================================== */

  document.querySelectorAll("[data-year]").forEach(element => {
    element.textContent = new Date().getFullYear();
  });

  /* =====================================================
     12. PROTEÇÃO DE REDIMENSIONAMENTO
  ===================================================== */

  window.addEventListener("resize", () => {
    resizeHero();
    resizeObject();
  });

});
