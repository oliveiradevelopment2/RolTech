(function () {
  "use strict";

  /* ==============================
     CONFIGURAÇÃO — troque aqui
     ============================== */
  const WHATSAPP_NUMBER = "5537988555983"; // (37) 98855-5983 — número oficial da RolTech
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function buildWaLink(message) {
    const text = encodeURIComponent(message);
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
  }

  /* ==============================
     LINKS PADRÃO DO WHATSAPP
     ============================== */
  document.querySelectorAll(".js-wa-cta").forEach((el) => {
    if (el.id === "panelCta") return; // esse é controlado pelo painel
    const msg = el.dataset.msgDefault || "Olá! Vim pelo site da RolTech e gostaria de um orçamento.";
    el.setAttribute("href", buildWaLink(msg));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });

  /* ==============================
     MENU MOBILE
     ============================== */
  const navToggle = document.getElementById("navToggle");
  const nav = document.getElementById("nav");

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const isOpen = nav.getAttribute("data-state") === "open";
      nav.setAttribute("data-state", isOpen ? "closed" : "open");
      navToggle.setAttribute("aria-expanded", String(!isOpen));
    });

    nav.querySelectorAll(".nav__link").forEach((link) => {
      link.addEventListener("click", () => {
        nav.setAttribute("data-state", "closed");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ==============================
     PAINEL DE DIAGNÓSTICO (breakers)
     ============================== */
  const breakers = document.querySelectorAll(".breaker");
  const panelStatus = document.getElementById("panelStatus");
  const panelCta = document.getElementById("panelCta");
  const selected = new Set();

  function updatePanel() {
    if (selected.size === 0) {
      panelStatus.textContent = "selecione o problema";
      panelCta.setAttribute(
        "href",
        buildWaLink("Olá! Vim pelo site e preciso de um orçamento de assistência elétrica.")
      );
      return;
    }

    panelStatus.textContent = `${selected.size} selecionado${selected.size > 1 ? "s" : ""}`;

    const lista = Array.from(selected)
      .map((item) => `- ${item}`)
      .join("\n");
    const mensagem = `Olá! Vim pelo site e preciso de um orçamento de assistência elétrica.\n\nProblema(s) selecionado(s):\n${lista}`;
    panelCta.setAttribute("href", buildWaLink(mensagem));
  }

  breakers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const service = btn.dataset.service;
      const isOn = btn.classList.toggle("is-on");
      if (isOn) {
        selected.add(service);
        if (!prefersReducedMotion) {
          btn.classList.remove("just-toggled");
          // força reflow para poder reiniciar a animação
          void btn.offsetWidth;
          btn.classList.add("just-toggled");
          setTimeout(() => btn.classList.remove("just-toggled"), 500);
        }
      } else {
        selected.delete(service);
      }
      updatePanel();
    });
  });

  if (panelCta) {
    panelCta.setAttribute("target", "_blank");
    panelCta.setAttribute("rel", "noopener");
  }

  /* ==============================
     BOTÃO FLUTUANTE — aparece após rolar
     ============================== */
  const fabWa = document.getElementById("fabWa");
  const heroSection = document.getElementById("topo");

  if (fabWa && heroSection) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        fabWa.classList.toggle("is-visible", !entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(heroSection);
  }

  /* ==============================
     HEADER — leve sombra ao rolar
     ============================== */
  const header = document.getElementById("header");
  if (header) {
    window.addEventListener(
      "scroll",
      () => {
        header.classList.toggle("is-scrolled", window.scrollY > 12);
      },
      { passive: true }
    );
  }

  /* ==============================
     REVEAL AO ROLAR (respeita reduced motion)
     ============================== */
  const revealEls = document.querySelectorAll("[data-reveal], .reveal-up");

  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ==============================
     CONTAGEM ANIMADA DOS NÚMEROS DE CONFIANÇA
     ============================== */
  const countEls = document.querySelectorAll("[data-count-to]");

  function animateCount(el) {
    const target = parseFloat(el.dataset.countTo);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const duration = 1200;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value = target * eased;
      el.textContent = `${prefix}${value.toFixed(decimals)}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
      }
    }
    requestAnimationFrame(tick);
  }

  if (countEls.length && !prefersReducedMotion && "IntersectionObserver" in window) {
    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    countEls.forEach((el) => countObserver.observe(el));
  }

  /* ==============================
     MENU — link ativo conforme a rolagem
     ============================== */
  const navLinks = document.querySelectorAll(".nav__link");
  const sectionsWithNav = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (navLinks.length && sectionsWithNav.length && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = `#${entry.target.id}`;
          const link = document.querySelector(`.nav__link[href="${id}"]`);
          if (!link) return;
          if (entry.isIntersecting) {
            navLinks.forEach((l) => l.classList.remove("is-active"));
            link.classList.add("is-active");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sectionsWithNav.forEach((section) => navObserver.observe(section));
  }

  /* ==============================
     TILT 3D SUTIL NO QUADRO DE DISJUNTORES
     ============================== */
  const panelCard = document.getElementById("breakerPanel");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (panelCard && canHover && !prefersReducedMotion) {
    const maxTilt = 5;

    panelCard.addEventListener("mousemove", (e) => {
      const rect = panelCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      panelCard.style.transform = `perspective(800px) rotateX(${(-y * maxTilt).toFixed(2)}deg) rotateY(${(x * maxTilt).toFixed(2)}deg)`;
    });

    panelCard.addEventListener("mouseleave", () => {
      panelCard.style.transform = "perspective(800px) rotateX(0deg) rotateY(0deg)";
    });
  }

  /* ==============================
     ANO NO RODAPÉ
     ============================== */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
