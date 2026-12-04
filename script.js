(() => {
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");

  if (menuToggle && nav) {
    const isOpen = () => menuToggle.getAttribute("aria-expanded") === "true";

    const setMenu = (open, returnFocus = false) => {
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
      nav.classList.toggle("is-open", open);

      if (open) {
        nav.querySelector("a")?.focus();
      } else if (returnFocus) {
        menuToggle.focus();
      }
    };

    menuToggle.addEventListener("click", () => setMenu(!isOpen()));

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("click", (event) => {
      if (!isOpen()) return;
      if (nav.contains(event.target) || menuToggle.contains(event.target)) return;
      setMenu(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !isOpen()) return;
      setMenu(false, true);
    });

    const desktop = window.matchMedia("(min-width: 861px)");
    const closeOnDesktop = (event) => {
      if (event.matches) setMenu(false);
    };

    if (desktop.addEventListener) {
      desktop.addEventListener("change", closeOnDesktop);
    } else {
      desktop.addListener(closeOnDesktop);
    }
  }

  const copyButton = document.querySelector(".js-copy-email");
  const toast = document.querySelector(".toast");
  let toastTimer;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2200);
  };

  const copyWithFallback = (text) => {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none;";
    document.body.append(field);
    field.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }

    field.remove();
    return copied;
  };

  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const email = copyButton.dataset.email;
      if (!email) return;

      if (copyWithFallback(email)) {
        showToast("邮箱已复制");
        return;
      }

      if (!navigator.clipboard?.writeText) {
        showToast("复制失败，请手动选择邮箱");
        return;
      }

      try {
        await navigator.clipboard.writeText(email);
        showToast("邮箱已复制");
      } catch {
        showToast("复制失败，请手动选择邮箱");
      }
    });
  }

  const navLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const linkById = new Map();
    navLinks.forEach((link) => {
      linkById.set(link.getAttribute("href").slice(1), link);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          navLinks.forEach((link) => link.removeAttribute("aria-current"));
          const activeLink = linkById.get(entry.target.id);
          if (activeLink) activeLink.setAttribute("aria-current", "location");
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }
})();
