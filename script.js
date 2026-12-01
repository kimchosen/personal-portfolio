// ─── Kim Arvin Pinili Portfolio — Main Script ───

document.addEventListener("DOMContentLoaded", () => {
  // Global scroll lock flag shared by observer and smooth click handlers
  let isNavScrolling = false;
  let scrollTimeout = null;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // 1. Mobile Navigation Toggle
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = nav.classList.toggle("open");
      toggle.classList.toggle("open", isOpen);
      toggle.setAttribute("aria-expanded", isOpen);
    });

    // Close mobile menu when clicking outside
    document.addEventListener("click", (e) => {
      if (
        nav.classList.contains("open") &&
        !nav.contains(e.target) &&
        !toggle.contains(e.target)
      ) {
        nav.classList.remove("open");
        toggle.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // 2. Editorial Section Scroll Reveal & Bidirectional (Down + Up) Staggered Animation
  document.querySelectorAll(".reveal-stagger").forEach((group) => {
    Array.from(group.children).forEach((child, index) => {
      child.style.setProperty("--stagger-idx", String(index));
    });
  });

  const revealEls = document.querySelectorAll(
    ".reveal, .reveal-clip, .reveal-fade, .reveal-stage, .reveal-media, .reveal-stagger, .reveal-header",
  );
  if (revealEls.length) {
    if ("IntersectionObserver" in window) {
      let lastScrollY = window.scrollY;
      let scrollDir = "down";
      window.addEventListener(
        "scroll",
        () => {
          const currY = window.scrollY;
          if (currY !== lastScrollY) {
            scrollDir = currY < lastScrollY ? "up" : "down";
            lastScrollY = currY;
          }
        },
        { passive: true },
      );

      // Reveal as an element enters from either scrolling down or scrolling up
      const enterObserver = new IntersectionObserver(
        (entries) => {
          const vh =
            window.innerHeight || document.documentElement.clientHeight || 900;
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            if (!el.classList.contains("is-visible")) {
              const dir =
                entry.boundingClientRect.top < 0 ||
                (scrollDir === "up" && entry.boundingClientRect.top < vh * 0.5)
                  ? "up"
                  : "down";
              if (el.dataset.revealDir !== dir) {
                el.dataset.revealDir = dir;
                void el.offsetWidth;
              }
              el.classList.add("is-visible");
            }
          });
        },
        { threshold: 0.02, rootMargin: "0px 0px -12px 0px" },
      );

      // Reset only after the element exits the viewport cleanly so re-entry replays smoothly
      const exitObserver = new IntersectionObserver(
        (entries) => {
          const vh =
            window.innerHeight || document.documentElement.clientHeight || 900;
          entries.forEach((entry) => {
            if (entry.isIntersecting) return;
            const el = entry.target;
            const rect = entry.boundingClientRect;
            if (rect.bottom <= -24 || rect.top >= vh + 24) {
              el.classList.remove("is-visible");
              el.dataset.revealDir = rect.bottom <= -24 ? "up" : "down";
            }
          });
        },
        { threshold: 0, rootMargin: "24px 0px 24px 0px" },
      );

      revealEls.forEach((el) => {
        el.dataset.revealDir = "down";
        enterObserver.observe(el);
        exitObserver.observe(el);
      });
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }
  }

  // 3. Full-Screen Lightbox Modal Logic (used inside Project Detail View)
  const lightbox = document.getElementById("image-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.add("hidden");
    lightbox.classList.remove("flex");
  }

  lightboxClose?.addEventListener("click", () => {
    closeLightbox();
    syncBodyScrollLock();
  });
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      closeLightbox();
      syncBodyScrollLock();
    }
  });

  // 3B. Project Detail View (Overview & Solution)
  const detailView = document.getElementById("project-detail-view");
  const detailBackBtn = document.getElementById("detail-back-btn");
  const detailBackBottomBtn = document.getElementById("detail-back-bottom-btn");
  const detailSwitchBtn = document.getElementById("detail-switch-btn");
  const detailSwitchLabel = document.getElementById("detail-switch-label");
  const detailHeaderTag = document.getElementById("detail-header-tag");
  const detailBadge = document.getElementById("detail-badge");
  const detailCategory = document.getElementById("detail-category");
  const detailTitle = document.getElementById("detail-title");
  const detailStack = document.getElementById("detail-stack");
  const detailMeta = document.getElementById("detail-meta");
  const detailOverview = document.getElementById("detail-overview");
  const detailSolution = document.getElementById("detail-solution");
  const detailHighlightsGrid = document.getElementById(
    "detail-highlights-grid",
  );
  const detailVisualContainer = document.getElementById(
    "detail-visual-container",
  );
  const detailContactCta = document.getElementById("detail-contact-cta");

  let activeDetailProjectId = null;
  let lastDetailTrigger = null;

  function isDetailOpen() {
    return Boolean(detailView && !detailView.classList.contains("hidden"));
  }

  function syncBodyScrollLock() {
    const lightboxOpen = Boolean(
      lightbox && !lightbox.classList.contains("hidden"),
    );
    document.body.style.overflow =
      lightboxOpen || isDetailOpen() ? "hidden" : "";
  }

  const projectDetails = {
    "academic-scheduler": {
      badge: "Thesis Project",
      category: "Full-Stack Web Application",
      title: "CLID",
      headerTag: "Project — Overview & Solution",
      switchTo: "woodzone",
      switchLabel: "Next: Woodzone",
      stack: ["React", "PHP", "MySQL", "REST API"],
      meta: "5 UI Modules + Backend Conflict Engine",
      overview:
        "CLID is a web system built for CvSU Naic Campus that helps department chairpersons and schedule coordinators organize teaching loads and class schedules in one place. Instead of tracking instructors, subjects, sections, and rooms across separate sheets, it keeps everything clear, structured, and easy to review.",
      solution:
        "Instead of chairpersons manually building schedules piece by piece where double bookings or overlapping classes easily happen, CLID automatically arranges schedules and checks for time, room, instructor, and section conflicts before saving. Users can also fine-tune schedules when needed and view clear weekly grids for classes, instructors, and rooms.",
      highlights: [
        {
          title: "Conflict Prevention",
          body: "Checks time slots, rooms, instructors, and class sections automatically so double bookings are caught before saving.",
        },
        {
          title: "Clear Weekly Grids",
          body: "Displays easy-to-read printable weekly schedules by instructor, class section, and room usage for quick review.",
        },
        {
          title: "Organized by Department",
          body: "Keeps teaching loads, school-year records, and department access separated cleanly for chairpersons and coordinators.",
        },
      ],
      gallery: [
        {
          src: "images/media__1781340880330.png",
          label: "Dashboard",
          route: "admin/dashboard",
        },
        {
          src: "images/media__1781340880185.png",
          label: "Instructors",
          route: "admin/instructors",
        },
        {
          src: "images/media__1781340880083.png",
          label: "Faculty Grid",
          route: "admin/faculty-grid",
        },
        {
          src: "images/media__1781340880220.png",
          label: "Class Blocks",
          route: "admin/class-schedules",
        },
        {
          src: "images/media__1781340880285.png",
          label: "Room Console",
          route: "admin/rooms",
        },
      ],
    },
    woodzone: {
      badge: "Latest Build",
      category: "Web Application • Responsive UI",
      title: "Woodzone",
      headerTag: "Project — Overview & Solution",
      switchTo: "academic-scheduler",
      switchLabel: "Prev: CLID",
      stack: ["Web Application", "Responsive UI"],
      meta: "Clean Architecture & Structured Data Workflow",
      overview:
        "Woodzone is a web application built with clean architecture, responsive product layouts, and an intuitive user interface designed to present catalog items clearly across viewports.",
      solution:
        "Structured around modular UI components and organized data management so catalog views remain responsive on desktop, tablet, and mobile devices while keeping navigation direct and predictable.",
      highlights: [
        {
          title: "Responsive Catalog UI",
          body: "Delivers structured product layouts that adapt cleanly across screen sizes without cramped spacing or horizontal overflow.",
        },
        {
          title: "Structured Data Flow",
          body: "Separates presentation from structured data handling so catalog items and views remain straightforward to maintain.",
        },
        {
          title: "Smooth User Navigation",
          body: "Prioritizes clear visual hierarchy and direct navigation paths from landing views into item exploration.",
        },
      ],
      gallery: [],
    },
  };

  function openImageInLightbox(src, altText) {
    if (!lightbox || !src) return;
    if (lightboxImg) {
      lightboxImg.src = src;
      lightboxImg.alt = altText || "Project Preview";
    }
    if (lightboxCaption) {
      lightboxCaption.textContent = altText || "Project Preview";
    }
    lightbox.classList.remove("hidden");
    lightbox.classList.add("flex");
    syncBodyScrollLock();
  }

  function renderDetailVisual(data) {
    if (!detailVisualContainer) return;
    detailVisualContainer.innerHTML = "";

    if (!data.gallery || data.gallery.length === 0) {
      const stage = document.createElement("div");
      stage.className = "browser-window w-full max-w-5xl mx-auto";
      stage.innerHTML = `
        <div class="browser-header">
          <span class="browser-dot browser-dot-close"></span>
          <span class="browser-dot browser-dot-min"></span>
          <span class="browser-dot browser-dot-max"></span>
          <div class="browser-address">woodzone / preview</div>
        </div>
        <div class="flex flex-col items-center justify-center h-64 sm:h-80 editorial-surface p-8 text-center">
          <div class="font-display text-lg font-bold uppercase tracking-tight text-[#0b0b0c] dark:text-[#f4f3ee]">
            Woodzone Preview Stage Ready
          </div>
          <p class="mt-2 max-w-md text-sm text-neutral-600 dark:text-neutral-400">
            Screenshots can be dropped into the <code class="font-mono font-bold text-[#0052ff] dark:text-sky-400">images/</code> folder to showcase full-size views here.
          </p>
        </div>
      `;
      detailVisualContainer.appendChild(stage);
      return;
    }

    let selectedIndex = 0;

    const headerBar = document.createElement("div");
    headerBar.className =
      "flex flex-wrap items-center justify-between gap-3 mb-5";
    headerBar.innerHTML = `
      <div class="font-mono text-[11px] font-bold uppercase tracking-widest text-neutral-600 dark:text-neutral-400">
        System Screens (${data.gallery.length} Views)
      </div>
      <button type="button"
        class="detail-expand-img-btn inline-flex items-center gap-1.5 border border-[#0b0b0c] dark:border-[#f4f3ee]/30 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0b0b0c] dark:text-[#f4f3ee] hover:bg-[#0b0b0c] hover:text-[#f4f3ee] dark:hover:bg-[#f4f3ee] dark:hover:text-[#0a0a0b] transition-colors cursor-pointer">
        Expand Image &#8599;
      </button>
    `;

    const frameWrap = document.createElement("div");
    frameWrap.className = "browser-window w-full";
    frameWrap.innerHTML = `
      <div class="browser-header">
        <span class="browser-dot browser-dot-close"></span>
        <span class="browser-dot browser-dot-min"></span>
        <span class="browser-dot browser-dot-max"></span>
        <div class="detail-browser-route browser-address"></div>
      </div>
      <div class="relative overflow-hidden bg-white dark:bg-[#0d0d10]">
        <img src="" alt="" class="detail-main-image w-full max-h-[28rem] object-cover object-top cursor-zoom-in" />
      </div>
    `;

    const imgEl = frameWrap.querySelector(".detail-main-image");
    const routeEl = frameWrap.querySelector(".detail-browser-route");
    const expandBtn = headerBar.querySelector(".detail-expand-img-btn");

    const strip = document.createElement("div");
    strip.className = "grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4";

    const updateActiveScreen = (idx) => {
      selectedIndex = idx;
      const current = data.gallery[selectedIndex];
      if (imgEl) {
        imgEl.src = current.src;
        imgEl.alt = `${data.title} — ${current.label}`;
      }
      if (routeEl) {
        routeEl.textContent = current.route;
      }
      strip.querySelectorAll("button").forEach((btn, i) => {
        btn.classList.toggle("active", i === selectedIndex);
      });
    };

    data.gallery.forEach((item, idx) => {
      const thumbBtn = document.createElement("button");
      thumbBtn.type = "button";
      thumbBtn.className =
        "filmstrip-thumb text-left cursor-pointer" +
        (idx === 0 ? " active" : "");
      thumbBtn.innerHTML = `
        <img src="${item.src}" alt="${item.label}" class="h-16 sm:h-20 w-full object-cover object-top" />
        <div class="border-t border-hairline px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase truncate">${item.label}</div>
      `;
      thumbBtn.addEventListener("click", () => updateActiveScreen(idx));
      strip.appendChild(thumbBtn);
    });

    detailVisualContainer.appendChild(headerBar);
    detailVisualContainer.appendChild(frameWrap);
    detailVisualContainer.appendChild(strip);

    updateActiveScreen(0);

    imgEl?.addEventListener("click", () => {
      const current = data.gallery[selectedIndex];
      openImageInLightbox(current.src, `${data.title} — ${current.label}`);
    });
    expandBtn?.addEventListener("click", () => {
      const current = data.gallery[selectedIndex];
      openImageInLightbox(current.src, `${data.title} — ${current.label}`);
    });
  }

  function openProjectDetail(projectId, triggerEl) {
    const data = projectDetails[projectId];
    if (!detailView || !data) return;

    activeDetailProjectId = projectId;
    if (triggerEl) lastDetailTrigger = triggerEl;

    if (detailHeaderTag) detailHeaderTag.textContent = data.headerTag;
    if (detailSwitchLabel) detailSwitchLabel.textContent = data.switchLabel;
    if (detailBadge) detailBadge.textContent = data.badge;
    if (detailCategory) detailCategory.textContent = data.category;
    if (detailTitle) detailTitle.textContent = data.title;
    if (detailMeta) detailMeta.textContent = data.meta;
    if (detailOverview) detailOverview.textContent = data.overview;
    if (detailSolution) detailSolution.textContent = data.solution;

    if (detailStack) {
      detailStack.innerHTML = "";
      data.stack.forEach((tag) => {
        const span = document.createElement("span");
        span.className =
          "border border-[#0b0b0c] dark:border-[#f4f3ee]/30 px-2.5 py-1 text-[#0b0b0c] dark:text-[#f4f3ee]";
        span.textContent = tag;
        detailStack.appendChild(span);
      });
    }

    if (detailHighlightsGrid) {
      detailHighlightsGrid.innerHTML = "";
      data.highlights.forEach((item) => {
        const cell = document.createElement("div");
        cell.className = "px-4 sm:px-6 lg:px-10 py-7 lg:py-9";
        cell.innerHTML = `
          <h4 class="font-display text-base font-bold uppercase tracking-tight text-[#0b0b0c] dark:text-[#f4f3ee]"></h4>
          <p class="mt-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300"></p>
        `;
        cell.querySelector("h4").textContent = item.title;
        cell.querySelector("p").textContent = item.body;
        detailHighlightsGrid.appendChild(cell);
      });
    }

    renderDetailVisual(data);

    detailView.scrollTop = 0;
    detailView.classList.remove("hidden");
    syncBodyScrollLock();

    if (!prefersReducedMotion) {
      void detailView.offsetWidth;
    }
    detailView.classList.add("is-open");
    detailBackBtn?.focus();
  }

  function closeProjectDetail(restoreFocus = true) {
    if (!detailView || detailView.classList.contains("hidden")) return;
    detailView.classList.remove("is-open");

    const finishClose = () => {
      detailView.classList.add("hidden");
      syncBodyScrollLock();
      if (
        restoreFocus &&
        lastDetailTrigger &&
        typeof lastDetailTrigger.focus === "function"
      ) {
        lastDetailTrigger.focus();
      }
      activeDetailProjectId = null;
    };

    if (prefersReducedMotion) {
      finishClose();
    } else {
      window.setTimeout(() => {
        if (!detailView.classList.contains("is-open")) {
          finishClose();
        }
      }, 280);
    }
  }

  document.querySelectorAll("[data-project-open]").forEach((trigger) => {
    const projectId = trigger.getAttribute("data-project-open");
    trigger.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      openProjectDetail(projectId, trigger);
    });
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openProjectDetail(projectId, trigger);
      }
    });
  });

  detailBackBtn?.addEventListener("click", () => closeProjectDetail(true));
  detailBackBottomBtn?.addEventListener("click", () =>
    closeProjectDetail(true),
  );

  detailSwitchBtn?.addEventListener("click", () => {
    const current = projectDetails[activeDetailProjectId];
    if (current?.switchTo) {
      openProjectDetail(current.switchTo);
    }
  });

  detailContactCta?.addEventListener("click", () => {
    closeProjectDetail(false);
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (lightbox && !lightbox.classList.contains("hidden")) {
      closeLightbox();
      syncBodyScrollLock();
      return;
    }
    if (isDetailOpen()) {
      closeProjectDetail(true);
    }
  });

  // 4. Sliding Pill Indicator & Active Link Highlighting (Desktop)
  const navUl = document.querySelector(".site-nav ul");
  const navLinks = document.querySelectorAll(".site-nav a");
  let pill = null;
  let currentActiveLink = null;

  function moveIndicator(link) {
    if (!pill || !link || window.innerWidth < 1024) return;
    const linkRect = link.getBoundingClientRect();
    const parentRect = navUl.getBoundingClientRect();

    const left = linkRect.left - parentRect.left;
    const top = linkRect.top - parentRect.top;
    const width = linkRect.width;
    const height = linkRect.height;

    pill.style.left = `${left}px`;
    pill.style.top = `${top}px`;
    pill.style.width = `${width}px`;
    pill.style.height = `${height}px`;
    pill.style.opacity = "1";
  }

  function setActiveLink(link) {
    if (!link) return;
    if (currentActiveLink && currentActiveLink !== link) {
      currentActiveLink.classList.remove("active");
    }
    currentActiveLink = link;
    currentActiveLink.classList.add("active");
    moveIndicator(currentActiveLink);
  }

  if (navUl && navLinks.length) {
    pill = document.createElement("div");
    pill.className =
      "nav-indicator-pill absolute pointer-events-none opacity-0 z-0 hidden lg:block";
    navUl.appendChild(pill);

    navLinks.forEach((link) => {
      link.addEventListener("mouseenter", () => {
        if (window.innerWidth >= 1024) moveIndicator(link);
      });
      link.addEventListener("click", () => {
        setActiveLink(link);
      });
    });

    navUl.addEventListener("mouseleave", () => {
      if (window.innerWidth >= 1024) {
        if (currentActiveLink) {
          moveIndicator(currentActiveLink);
        } else {
          pill.style.opacity = "0";
        }
      }
    });

    // Track active section on scroll
    const sections = document.querySelectorAll("section[id]");
    if (sections.length) {
      const activeNavObserver = new IntersectionObserver(
        (entries) => {
          if (isNavScrolling) return; // Don't jitter indicator pill during programmatic smooth scroll
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute("id");
              const matchingLink = document.querySelector(
                `.site-nav a[href="#${id}"]`,
              );
              if (matchingLink) {
                setActiveLink(matchingLink);
              }
            }
          });
        },
        { rootMargin: "-20% 0px -50% 0px" },
      );
      sections.forEach((section) => activeNavObserver.observe(section));
    }

    window.addEventListener("resize", () => {
      if (currentActiveLink && window.innerWidth >= 1024) {
        pill.style.transition = "none";
        moveIndicator(currentActiveLink);
        pill.offsetHeight; // force reflow
        pill.style.transition = "";
      } else if (window.innerWidth < 1024 && pill) {
        pill.style.opacity = "0";
      }
    });

    // Initial active link setup
    const currentHash = window.location.hash;
    const initialLink =
      document.querySelector(`.site-nav a[href="${currentHash}"]`) ||
      navLinks[0];
    if (initialLink) {
      setTimeout(() => {
        setActiveLink(initialLink);
      }, 100);
    }
  }

  // 5. Silky Smooth Navigation Gliding (Up-to-Down and Down-to-Up)
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      const targetId = href.substring(1);
      const target = document.getElementById(targetId);

      if (target) {
        e.preventDefault();
        const header = document.querySelector("header");
        const headerHeight = header ? header.offsetHeight : 64;

        // Going all the way to top for #home, or landing with offset below header
        const targetTop =
          targetId === "home"
            ? 0
            : Math.max(
                0,
                target.getBoundingClientRect().top +
                  window.pageYOffset -
                  headerHeight -
                  12,
              );

        // Lock observer temporarily so indicator smoothly targets destination without flicker
        isNavScrolling = true;
        if (scrollTimeout) clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
          isNavScrolling = false;
        }, 800);

        // Smooth glide up or down
        window.scrollTo({
          top: targetTop,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });

        // Highlight matching nav link and glide indicator pill
        const matchingNavLink = document.querySelector(
          `.site-nav a[href="#${targetId}"]`,
        );
        if (matchingNavLink) {
          setActiveLink(matchingNavLink);
        }

        // Update URL hash cleanly without instant jump
        if (window.history && window.history.pushState) {
          window.history.pushState(null, null, "#" + targetId);
        }

        // Close mobile drawer if open
        if (nav && nav.classList.contains("open")) {
          nav.classList.remove("open");
          toggle?.classList.remove("open");
          toggle?.setAttribute("aria-expanded", "false");
        }
      }
    });
  });

  // 6. Theme Toggle (Light & Night Appearance)
  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = document.documentElement.classList.toggle("dark");
      localStorage.setItem("theme", isDark ? "dark" : "light");
    });
  }

  // 7. Contact Form Submission (Web3Forms + Mailto Fallback)
  const form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const status = form.querySelector(".form-status");
      if (status) {
        status.textContent = "Sending message...";
        status.className =
          "form-status mt-3 text-xs font-semibold text-sky-700 dark:text-sky-400";
      }

      const formData = new FormData(form);
      const name = formData.get("name");
      const email = formData.get("email");
      const subject = formData.get("subject") || "Portfolio Inquiry";
      const message = formData.get("message");

      const accessKey = "YOUR_WEB3FORMS_ACCESS_KEY_HERE";

      // If key is unconfigured, fallback immediately to default mail client
      if (accessKey === "YOUR_WEB3FORMS_ACCESS_KEY_HERE" || !accessKey.trim()) {
        const recipient = "kimarvinchosen@gmail.com";
        const mailtoBody = `Hi Kim,\n\n${message}\n\nFrom: ${name} (${email})`;
        const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailtoBody)}`;

        window.location.href = mailtoUrl;

        if (status) {
          status.textContent = "Opening your email app to send message...";
          status.className =
            "form-status mt-3 text-xs font-semibold text-sky-700 dark:text-sky-400";
        }
        form.reset();
        return;
      }

      formData.append("access_key", accessKey);
      formData.append("from_name", "Kim Arvin Pinili Portfolio");

      const host = "api.web3forms.com";
      const submitUrl = "https://" + host + "/submit";

      try {
        const response = await fetch(submitUrl, {
          method: "POST",
          body: formData,
        });

        const result = await response.json();

        if (response.status === 200 && result.success) {
          if (status) {
            status.textContent =
              "Thank you! Your message has been sent successfully.";
            status.className =
              "form-status mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400";
          }
          form.reset();
        } else {
          throw new Error(result.message || "Submission failed");
        }
      } catch (error) {
        console.error("Form error:", error);
        if (status) {
          status.textContent = "Redirecting to your email client...";
          status.className =
            "form-status mt-3 text-xs font-semibold text-amber-700 dark:text-amber-400";
        }
        setTimeout(() => {
          const recipient = "kimarvinchosen@gmail.com";
          const mailtoBody = `Hi Kim,\n\n${message}\n\nFrom: ${name} (${email})`;
          const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailtoBody)}`;
          window.location.href = mailtoUrl;
        }, 1200);
      }
    });
  }

  // 8. Dual-Row Horizontal Tech Stack Marquee (Top: L->R, Bottom: R->L) & Wavy Motion
  function initTechStackMarquee() {
    const marquee = document.querySelector(".skills-marquee");
    if (!marquee) return;

    const nodes = Array.from(marquee.querySelectorAll(".serpentine-node"));
    const count = nodes.length;
    if (!count) return;

    const topCount = Math.ceil(count / 2);
    const topNodes = nodes.slice(0, topCount);
    const bottomNodes = nodes.slice(topCount);

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let metrics = null;
    let travelOffset = 0;
    let waveTime = 0;
    let rafId = null;
    let lastTs = null;
    let isInView = false;

    function isMarqueeNearViewport() {
      const rect = marquee.getBoundingClientRect();
      const vh =
        window.innerHeight || document.documentElement.clientHeight || 900;
      return (
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom >= -350 &&
        rect.top <= vh + 350
      );
    }

    function computeMetrics() {
      const width = marquee.clientWidth;
      const height = marquee.clientHeight;
      if (width <= 0 || height <= 0) return null;

      const isReduced = reducedMotionQuery.matches;
      const sampleIcon = nodes[0]?.querySelector(".marquee-icon");
      const iconHeight = sampleIcon
        ? sampleIcon.getBoundingClientRect().height || 64
        : 64;
      const maxIconWidth = nodes.reduce((maxW, node) => {
        const w = node.getBoundingClientRect().width;
        return w > maxW ? w : maxW;
      }, iconHeight * 1.5);

      const hoverScale = 1.14;
      const baseWaveAmp = Math.min(13, Math.max(8, iconHeight * 0.19));
      const waveAmp = isReduced ? baseWaveAmp * 0.42 : baseWaveAmp;
      const verticalMargin = Math.ceil(
        (iconHeight * hoverScale) / 2 + baseWaveAmp + 10,
      );
      const rowOffset = Math.min(72, Math.max(38, height / 2 - verticalMargin));
      const midY = height / 2;
      const topY = midY - rowOffset;
      const bottomY = midY + rowOffset;

      const wrapPad = Math.ceil((maxIconWidth * hoverScale) / 2 + 24);
      const minRowSpan = topCount * (iconHeight * 1.9);
      const rowSpan = Math.max(width + wrapPad * 2, minRowSpan);
      const speed = isReduced ? 46 : 88;

      return {
        topY,
        bottomY,
        wrapPad,
        rowSpan,
        waveAmp,
        wavePeriod: isReduced ? 4.2 : 2.9,
        speed,
      };
    }

    function renderFrame() {
      if (!metrics) {
        metrics = computeMetrics();
        if (!metrics) return;
      }

      const twoPi = Math.PI * 2;
      const baseWave = (waveTime * twoPi) / metrics.wavePeriod;
      const waveCycles = 2;
      const { topY, bottomY, wrapPad, rowSpan, waveAmp } = metrics;

      for (let i = 0; i < topNodes.length; i += 1) {
        const rawPos =
          (travelOffset + (i / topNodes.length) * rowSpan) % rowSpan;
        const x = -wrapPad + rawPos;
        const wavePhase = baseWave - (i / topNodes.length) * twoPi * waveCycles;
        const y = topY + waveAmp * Math.sin(wavePhase);
        topNodes[i].style.transform =
          `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%)`;
      }

      for (let i = 0; i < bottomNodes.length; i += 1) {
        const rawPos =
          (travelOffset + (i / bottomNodes.length) * rowSpan) % rowSpan;
        const x = rowSpan - wrapPad - rawPos;
        const wavePhase =
          baseWave +
          (i / bottomNodes.length) * twoPi * waveCycles +
          Math.PI * 0.5;
        const y = bottomY + waveAmp * Math.sin(wavePhase);
        bottomNodes[i].style.transform =
          `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%)`;
      }
    }

    function tick(ts) {
      if ((!isInView && !isMarqueeNearViewport()) || document.hidden) {
        rafId = null;
        lastTs = null;
        return;
      }

      if (lastTs !== null) {
        const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
        if (!metrics) metrics = computeMetrics();
        if (metrics) {
          travelOffset = (travelOffset + metrics.speed * dt) % metrics.rowSpan;
          waveTime += dt;
        }
      }
      lastTs = ts;
      renderFrame();
      rafId = requestAnimationFrame(tick);
    }

    function syncPlayback() {
      const shouldRun =
        (isInView || isMarqueeNearViewport()) && !document.hidden;
      if (shouldRun) {
        metrics = computeMetrics();
        renderFrame();
        if (rafId === null) {
          lastTs = null;
          rafId = requestAnimationFrame(tick);
        }
      } else if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
        lastTs = null;
      }
    }

    function refreshMetrics() {
      const prevSpan = metrics?.rowSpan || 0;
      metrics = computeMetrics();
      if (metrics && prevSpan > 0) {
        travelOffset = (travelOffset / prevSpan) * metrics.rowSpan;
      }
      renderFrame();
      syncPlayback();
    }

    if ("IntersectionObserver" in window) {
      const marqueeObserver = new IntersectionObserver(
        (entries) => {
          isInView = entries.some((entry) => entry.isIntersecting);
          syncPlayback();
        },
        { rootMargin: "350px 0px" },
      );
      marqueeObserver.observe(marquee);
    } else {
      isInView = true;
    }

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(() => {
        refreshMetrics();
      });
      resizeObserver.observe(marquee);
    } else {
      window.addEventListener("resize", refreshMetrics, { passive: true });
    }

    document.addEventListener("visibilitychange", syncPlayback);
    reducedMotionQuery.addEventListener?.("change", refreshMetrics);
    window.addEventListener("load", refreshMetrics, { once: true });

    refreshMetrics();
  }

  initTechStackMarquee();

  // 9. Offerings Showcase (Bidirectional Entrance + Expanding Columns + Touch Support)
  function initOfferingsShowcase() {
    const section = document.getElementById("offerings");
    if (!section) return;

    const grid = section.querySelector(".offerings-grid");
    const cols = Array.from(section.querySelectorAll(".offering-col"));
    if (!grid || !cols.length) return;

    const canHover = window.matchMedia("(hover: hover)");

    function setExpanded(activeCol) {
      grid.classList.toggle("has-active", Boolean(activeCol));
      cols.forEach((col) => {
        col.classList.toggle("is-expanded", col === activeCol);
      });
    }

    cols.forEach((col) => {
      col.addEventListener("mouseenter", () => {
        if (canHover.matches && window.innerWidth >= 1024) {
          setExpanded(col);
        }
      });

      col.addEventListener("focusin", () => {
        if (window.innerWidth >= 1024) {
          setExpanded(col);
        }
      });

      col.addEventListener("click", (e) => {
        // On desktop-width touch screens without hover, first tap expands so details can be read
        if (
          !canHover.matches &&
          window.innerWidth >= 1024 &&
          !col.classList.contains("is-expanded")
        ) {
          e.preventDefault();
          setExpanded(col);
        }
      });
    });

    grid.addEventListener("mouseleave", () => setExpanded(null));
    grid.addEventListener("focusout", (e) => {
      if (!grid.contains(e.relatedTarget)) {
        setExpanded(null);
      }
    });

    let lastY = window.scrollY;
    let scrollDir = "down";
    let checkRafId = null;

    section.classList.add("has-motion");

    function updateOfferingsReveal(useNextFrame = false) {
      checkRafId = null;
      const vh =
        window.innerHeight || document.documentElement.clientHeight || 900;
      const rect = section.getBoundingClientRect();
      const entering = rect.top < vh * 0.9 && rect.bottom > vh * 0.1;
      const offScreen = rect.bottom <= -24 || rect.top >= vh + 24;

      if (entering && !section.classList.contains("is-inview")) {
        const dir = scrollDir === "up" || (useNextFrame && rect.top < 0) ? "up" : "down";
        if (section.dataset.enterDir !== dir) {
          section.dataset.enterDir = dir;
        }
        void section.offsetWidth;
        if (useNextFrame) {
          requestAnimationFrame(() => section.classList.add("is-inview"));
        } else {
          section.classList.add("is-inview");
        }
      } else if (offScreen && section.classList.contains("is-inview")) {
        setExpanded(null);
        section.classList.remove("is-inview");
        section.dataset.enterDir = rect.bottom <= -24 ? "up" : "down";
      }
    }

    function scheduleRevealCheck() {
      const currY = window.scrollY;
      if (currY !== lastY) {
        scrollDir = currY < lastY ? "up" : "down";
        lastY = currY;
      }
      if (checkRafId === null) {
        checkRafId = requestAnimationFrame(() => updateOfferingsReveal(false));
      }
    }

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        () => scheduleRevealCheck(),
        { threshold: [0, 0.08, 0.2] },
      );
      observer.observe(section);
    }

    window.addEventListener("scroll", scheduleRevealCheck, { passive: true });
    window.addEventListener("resize", scheduleRevealCheck, { passive: true });
    updateOfferingsReveal(true);
  }

  initOfferingsShowcase();
});
