/* vakil — تعامل‌های سبک قالب (بدون وابستگی) */
(function () {
  "use strict";

  var doc = document;

  /* انیمیشن ورود فقط وقتی فعال می‌شود که مرورگر IntersectionObserver داشته باشد؛
     بدون جاوااسکریپت یا در مرورگرهای قدیمی همه‌ی بخش‌ها دیده می‌شوند. */
  var revealSupported = "IntersectionObserver" in window;
  if (revealSupported) {
    doc.documentElement.classList.add("vk-js");
  }

  /* منوی موبایل (پیش‌نمایش استاتیک) */
  var burger = doc.querySelector(".vk-burger");
  var nav = doc.querySelector(".vk-demo-nav");

  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      doc.body.classList.toggle("vk-menu-open", open);
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a") && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
        doc.body.classList.remove("vk-menu-open");
      }
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
        doc.body.classList.remove("vk-menu-open");
        burger.focus();
      }
    });
  }

  /* سایه سربرگ هنگام اسکرول */
  var header = doc.querySelector(".vk-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* نمایش تدریجی بخش‌ها */
  var items = doc.querySelectorAll(".vk-reveal");

  if (items.length) {
    if (!revealSupported) {
      items.forEach(function (el) {
        el.classList.add("is-in");
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
      );

      items.forEach(function (el) {
        observer.observe(el);
      });
    }
  }

  /* سال جاری در پابرگ (تقویم هجری شمسی) */
  var yearEls = doc.querySelectorAll("[data-vk-year]");
  if (yearEls.length) {
    var year;
    try {
      year = new Intl.DateTimeFormat("fa-IR", { year: "numeric" }).format(new Date());
    } catch (error) {
      year = String(new Date().getFullYear());
    }
    yearEls.forEach(function (el) {
      el.textContent = year;
    });
  }
})();
