/* ==========================================
   LAGO VERDE EXPERIENCE
   SISTEMA CINEMATOGRÁFICO COMPLETO
========================================== */

document.addEventListener("DOMContentLoaded", () => {

  const mobile = window.innerWidth <= 768;
  const reduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let flowerGroup;
  let petals = [];
  let renderer;
  let scene;
  let camera;
  let heroRenderer;
  let heroScene;
  let heroCamera;
  let heroParticles;

  /* ======================================
     LOADER
  ====================================== */

  const loader = document.querySelector(".loader");

  document.body.classList.add("loading");

  function start() {
    if (window.startedExperience) return;
    window.startedExperience = true;

    if (window.gsap && loader) {
      gsap.to(loader, {
        opacity: 0,
        duration: 0.8,
        delay: 0.2,
        onComplete: () => {
          loader.style.display = "none";
          document.body.classList.remove("loading");
          initialize();
        }
      });
    } else {
      if (loader) loader.style.display = "none";
      document.body.classList.remove("loading");
      initialize();
    }
  }

  if (document.readyState === "complete") {
    start();
  } else {
    window.addEventListener("load", start, { once: true });
  }

  /* ======================================
     MENU MOBILE
  ====================================== */

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      toggle.classList.toggle("active");
      nav.classList.toggle("open");

      toggle.setAttribute(
        "aria-expanded",
        nav.classList.contains("open")
      );
    });

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        toggle.classList.remove("active");
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ======================================
     HEADER
  ====================================== */

  const header = document.querySelector(".header");

  window.addEventListener("scroll", () => {
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 70);
    }
  }, { passive: true });

  /* ======================================
     NAVEGAÇÃO SUAVE
  ====================================== */

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const target = document.querySelector(
        link.getAttribute("href")
      );

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: reduced ? "auto" : "smooth"
      });
    });
  });

  /* ======================================
     INICIALIZAÇÃO
  ====================================== */

  function initialize() {
    createParticles();
    createFlower();

    document.querySelectorAll("[data-year]").forEach(el => {
      el.textContent = new Date().getFullYear();
    });

    if (!window.gsap || !window.ScrollTrigger || reduced) return;

    gsap.registerPlugin(ScrollTrigger);

    animateHero();
    animateSections();
    animateFlowerOnScroll();

    setTimeout(() => ScrollTrigger.refresh(), 600);
  }

  /* ======================================
     PARTÍCULAS DO HERO
  ====================================== */

  function createParticles() {
    const canvas = document.querySelector("#heroCanvas");

    if (!canvas || !window.THREE) return;

    heroScene = new THREE.Scene();

    heroCamera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    heroCamera.position.z = 9;

    heroRenderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !mobile
    });

    heroRenderer.setPixelRatio(
      Math.min(window.devicePixelRatio, mobile ? 1.25 : 1.7)
    );

    resizeHero();

    const count = mobile ? 150 : 350;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    const material = new THREE.PointsMaterial({
      color: 0xd7bd83,
      size: mobile ? 0.045 : 0.06,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    heroParticles = new THREE.Points(geometry, material);
    heroScene.add(heroParticles);

    function animate() {
      requestAnimationFrame(animate);

      if (!reduced) {
        heroParticles.rotation.y += 0.0003;
        heroParticles.rotation.x += 0.0001;
      }

      heroRenderer.render(heroScene, heroCamera);
    }

    animate();
  }

  function resizeHero() {
    const canvas = document.querySelector("#heroCanvas");

    if (!canvas || !heroRenderer || !heroCamera) return;

    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;

    heroCamera.aspect = w / h;
    heroCamera.updateProjectionMatrix();
    heroRenderer.setSize(w, h);
  }

  /* ======================================
     FLOR 3D — NOVA CONSTRUÇÃO
  ====================================== */

  function createFlower() {
    const canvas = document.querySelector("#objectCanvas");

    if (!canvas || !window.THREE) return;

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(
      35,
      1,
      0.1,
      100
    );

    camera.position.set(0, 0, mobile ? 8.5 : 7.5);

    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !mobile
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, mobile ? 1.25 : 1.7)
    );

    renderer.outputEncoding = THREE.sRGBEncoding;

    resizeFlower();

    flowerGroup = new THREE.Group();
    scene.add(flowerGroup);

    const gold = new THREE.MeshPhysicalMaterial({
      color: 0xc5a365,
      metalness: 0.55,
      roughness: 0.25,
      clearcoat: 1,
      side: THREE.DoubleSide
    });

    const green = new THREE.MeshPhysicalMaterial({
      color: 0x176044,
      metalness: 0.18,
      roughness: 0.3,
      clearcoat: 1,
      side: THREE.DoubleSide
    });

    // Pétalas com pivôs individuais.
    // Cada pétala será animada pela rolagem.

    const petalGeometry = new THREE.SphereGeometry(
      1,
      40,
      28
    );

    const totalPetals = 12;

    for (let i = 0; i < totalPetals; i++) {

      const angle = (i / totalPetals) * Math.PI * 2;

      const pivot = new THREE.Group();

      pivot.rotation.z = angle;

      const petal = new THREE.Mesh(
        petalGeometry,
        i % 3 === 0 ? gold : green
      );

      petal.scale.set(0.48, 1.35, 0.20);

      petal.position.y = 0.78;

      pivot.add(petal);

      // Começa parcialmente recolhida.
      pivot.scale.setScalar(0.18);

      flowerGroup.add(pivot);
      petals.push(pivot);
    }

    // Centro dourado

    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 40, 40),
      new THREE.MeshPhysicalMaterial({
        color: 0xe0c17c,
        metalness: 0.75,
        roughness: 0.2,
        clearcoat: 1
      })
    );

    flowerGroup.add(center);

    // Pequenos detalhes no centro

    const detailMaterial = new THREE.MeshStandardMaterial({
      color: 0x987344,
      metalness: 0.6,
      roughness: 0.35
    });

    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI * 2 / 16;

      const detail = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 12, 12),
        detailMaterial
      );

      detail.position.set(
        Math.cos(angle) * 0.29,
        Math.sin(angle) * 0.29,
        0.39
      );

      flowerGroup.add(detail);
    }

    // Iluminação

    scene.add(new THREE.AmbientLight(0xffffff, 1.25));

    const light1 = new THREE.PointLight(0xffd99a, 2.8, 30);
    light1.position.set(3, 4, 6);
    scene.add(light1);

    const light2 = new THREE.PointLight(0x267c50, 2, 30);
    light2.position.set(-4, -3, 4);
    scene.add(light2);

    const light3 = new THREE.PointLight(0xffffff, 1.3, 20);
    light3.position.set(0, 4, -3);
    scene.add(light3);

    // A flor permanece de frente.
    flowerGroup.rotation.set(0, 0, 0);

    function animate() {
      requestAnimationFrame(animate);

      // Movimento muito leve entre as rolagens.
      // A transformação principal será controlada pelo GSAP.

      if (!reduced) {
        flowerGroup.position.y =
          Math.sin(Date.now() * 0.0007) * 0.07;
      }

      renderer.render(scene, camera);
    }

    animate();
  }

  function resizeFlower() {
    const canvas = document.querySelector("#objectCanvas");

    if (!canvas || !renderer || !camera) return;

    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;

    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    renderer.setSize(w, h);
  }

  /* ======================================
     ANIMAÇÃO DO HERO
  ====================================== */

  function animateHero() {
    const title = document.querySelector(".hero h1");
    const paragraph = document.querySelector(".hero p");
    const image = document.querySelector(".hero-image");

    const timeline = gsap.timeline();

    if (title) {
      timeline.from(title, {
        y: 90,
        opacity: 0,
        duration: 1.3,
        ease: "power3.out"
      });
    }

    if (paragraph) {
      timeline.from(paragraph, {
        y: 35,
        opacity: 0,
        duration: 0.9
      }, "-=0.7");
    }

    if (image) {
      gsap.fromTo(image,
        { scale: 1.15 },
        { scale: 1, duration: 2, ease: "power2.out" }
      );
    }
  }

  /* ======================================
     ANIMAÇÕES DAS SEÇÕES
  ====================================== */

  function animateSections() {
    const selectors = [
      ".manifesto",
      ".nature",
      ".gastronomy",
      ".final-scene",
      ".contact"
    ];

    selectors.forEach(selector => {
      document.querySelectorAll(selector).forEach(section => {

        const title = section.querySelector("h2");

        if (title) {
          gsap.from(title, {
            y: 65,
            opacity: 0,
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 75%"
            }
          });
        }

        const image = section.querySelector("img");

        if (image) {
          gsap.fromTo(image,
            { scale: 1.18 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.5
              }
            }
          );
        }
      });
    });

    document.querySelectorAll(".food-card").forEach((card, index) => {
      gsap.from(card, {
        y: 70,
        opacity: 0,
        scale: 0.94,
        duration: 1,
        delay: index * 0.08,
        scrollTrigger: {
          trigger: card,
          start: "top 90%"
        }
      });
    });
  }

  /* ======================================
     FLOR CONTROLADA PELA ROLAGEM
  ====================================== */

  function animateFlowerOnScroll() {
    const section = document.querySelector(".object-scene");

    if (!section || !flowerGroup) return;

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "+=150%",
        scrub: 1.5,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });

    // A flor cresce e ganha destaque.

    timeline.to(flowerGroup.scale, {
      x: mobile ? 1.25 : 1.55,
      y: mobile ? 1.25 : 1.55,
      z: mobile ? 1.25 : 1.55,
      ease: "none",
      duration: 1
    }, 0);

    // As pétalas se abrem uma após a outra.

    petals.forEach((petal, index) => {
      timeline.to(petal.scale, {
        x: 1,
        y: 1,
        z: 1,
        ease: "back.out(1.5)",
        duration: 0.65
      }, index * 0.055);
    });

    // Rotação e inclinação sincronizadas com o scroll.

    timeline.to(flowerGroup.rotation, {
      y: Math.PI * 0.65,
      z: Math.PI * 0.12,
      ease: "none",
      duration: 1
    }, 0);

    // Aproximação suave da câmera.

    timeline.to(camera.position, {
      z: mobile ? 7 : 6,
      ease: "none",
      duration: 1
    }, 0);

    // Movimento lateral discreto.

    timeline.to(flowerGroup.position, {
      x: 0.15,
      ease: "none",
      duration: 1
    }, 0);

  }

  /* ======================================
     REDIMENSIONAMENTO
  ====================================== */

  let resizeTimer;

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
      resizeHero();
      resizeFlower();

      if (window.ScrollTrigger) {
        ScrollTrigger.refresh();
      }
    }, 250);
  });

});
