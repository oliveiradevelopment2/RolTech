(function () {
  "use strict";

  /* ==============================
     CONFIGURAÇÃO — troque aqui
     ============================== */
  const WHATSAPP_NUMBER = "5537999999999"; // formato: 55 + DDD + número, sem espaços ou símbolos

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
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealEls = document.querySelectorAll("[data-reveal]");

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
     ANO NO RODAPÉ
     ============================== */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
