/* vakil — تعامل‌ها و جلوه‌های حرکتی (بدون وابستگی) */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var revealSupported = "IntersectionObserver" in window;

  /* بدون جاوااسکریپت یا بدون IntersectionObserver هیچ متنی پنهان نمی‌شود */
  if (revealSupported) {
    root.classList.add("vk-js");
  }

  /* ---------- نوار پیشرفت و هاله‌ی نشانگر ---------- */

  var progress = doc.createElement("div");
  progress.className = "vk-progress";
  progress.setAttribute("aria-hidden", "true");
  doc.body.appendChild(progress);

  var glow = null;
  if (finePointer && !reduceMotion) {
    glow = doc.createElement("div");
    glow.className = "vk-glow";
    glow.setAttribute("aria-hidden", "true");
    doc.body.appendChild(glow);
  }

  var progressQueued = false;

  function paintProgress() {
    progressQueued = false;
    var max = root.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
  }

  function queueProgress() {
    if (progressQueued) {
      return;
    }
    progressQueued = true;
    window.requestAnimationFrame(paintProgress);
  }

  window.addEventListener("scroll", queueProgress, { passive: true });
  window.addEventListener("resize", queueProgress);
  paintProgress();

  /* ---------- منوی موبایل (فقط پیش‌نمایش استاتیک) ---------- */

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

  /* ---------- سایه‌ی سربرگ و پارالاکس هیرو ---------- */

  var header = doc.querySelector(".vk-header");
  var media = doc.querySelector(".vk-hero__media");
  var portrait = doc.querySelector(".vk-portrait");
  var heroQueued = false;

  function paintHero() {
    heroQueued = false;

    if (header) {
      header.classList.toggle("is-stuck", window.scrollY > 12);
    }

    if (media && portrait && !reduceMotion) {
      var box = media.getBoundingClientRect();
      var offset = (box.top + box.height / 2 - window.innerHeight / 2) * -0.05;
      offset = Math.max(-26, Math.min(26, offset));
      portrait.style.transform = "translate3d(0," + offset.toFixed(1) + "px,0)";
    }
  }

  window.addEventListener("scroll", function () {
    if (!heroQueued) {
      heroQueued = true;
      window.requestAnimationFrame(paintHero);
    }
  }, { passive: true });

  paintHero();

  /* ---------- نمایش تدریجی بخش‌ها ---------- */

  var items = doc.querySelectorAll(".vk-reveal");

  if (items.length) {
    if (!revealSupported || reduceMotion) {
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
        var siblings = el.parentNode
          ? Array.prototype.filter.call(el.parentNode.children, function (child) {
              return child.classList && child.classList.contains("vk-reveal");
            })
          : [];
        var index = siblings.indexOf(el);

        if (index > 0) {
          el.style.transitionDelay = Math.min(index * 90, 450) + "ms";
        }

        observer.observe(el);
      });
    }
  }

  /* ---------- شمارنده‌ی آمار ---------- */

  var faDigits = "۰۱۲۳۴۵۶۷۸۹";

  function toLatin(text) {
    return String(text).replace(/[۰-۹]/g, function (digit) {
      return String(faDigits.indexOf(digit));
    });
  }

  function formatFa(value) {
    return value.toLocaleString("fa-IR");
  }

  function counterData(text) {
    var latin = toLatin(text);
    var first = latin.search(/\d/);

    if (first < 0) {
      return null;
    }

    var last = latin.length - 1;
    while (last > first && !/\d/.test(latin.charAt(last))) {
      last--;
    }

    var digits = latin.slice(first, last + 1).replace(/\D/g, "");
    var value = parseInt(digits, 10);

    if (!value || digits.length < 2) {
      return null;
    }

    return {
      value: value,
      prefix: latin.slice(0, first),
      suffix: latin.slice(last + 1)
    };
  }

  function animateStat(el) {
    var data = counterData(el.textContent);

    if (!data || el.dataset.vkCounted) {
      return;
    }

    el.dataset.vkCounted = "1";

    var start = null;
    var duration = 1500;

    function step(now) {
      if (start === null) {
        start = now;
      }

      var position = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - position, 3);

      el.textContent = data.prefix + formatFa(Math.round(data.value * eased)) + data.suffix;

      if (position < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = data.prefix + formatFa(data.value) + data.suffix;
      }
    }

    window.requestAnimationFrame(step);
  }

  var stats = doc.querySelectorAll(".vk-hero__meta strong, .vk-hero__meta .wp-block-heading");

  if (stats.length) {
    if (!revealSupported || reduceMotion) {
      stats.forEach(function (el) {
        el.dataset.vkCounted = "1";
      });
    } else {
      var statObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateStat(entry.target);
              statObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.6 }
      );

      stats.forEach(function (el) {
        statObserver.observe(el);
      });
    }
  }

  /* ---------- تیلت، نورافکن، آهنربا و هاله‌ی نشانگر ---------- */

  if (finePointer && !reduceMotion) {
    var tiltables = doc.querySelectorAll(
      ".vk-card, .vk-step, .vk-quote, .vk-panel, .vk-note-card, .vk-badge-card"
    );

    tiltables.forEach(function (el) {
      el.addEventListener("pointermove", function (event) {
        var box = el.getBoundingClientRect();
        var px = (event.clientX - box.left) / box.width;
        var py = (event.clientY - box.top) / box.height;

        el.style.setProperty("--vk-mx", (px * 100).toFixed(1) + "%");
        el.style.setProperty("--vk-my", (py * 100).toFixed(1) + "%");
        el.style.setProperty("--vk-rx", ((0.5 - py) * 5).toFixed(2) + "deg");
        el.style.setProperty("--vk-ry", ((px - 0.5) * 6).toFixed(2) + "deg");
      });

      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--vk-rx", "0deg");
        el.style.setProperty("--vk-ry", "0deg");
      });
    });

    doc.querySelectorAll(".vk-hero__actions .vk-btn").forEach(function (button) {
      button.addEventListener("pointermove", function (event) {
        var box = button.getBoundingClientRect();
        var dx = ((event.clientX - box.left) / box.width - 0.5) * 8;
        var dy = ((event.clientY - box.top) / box.height - 0.5) * 6;
        button.style.transform =
          "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0)";
      });

      button.addEventListener("pointerleave", function () {
        button.style.transform = "";
      });
    });

    if (glow) {
      doc.addEventListener("pointermove", function (event) {
        glow.style.transform =
          "translate3d(" + event.clientX + "px," + event.clientY + "px,0)";
      }, { passive: true });
    }
  }

  /* ---------- نوار روان اعتمادها ---------- */

  var trust = doc.querySelector(".vk-trust");
  var trustList = trust ? trust.querySelector(".vk-trust__list") : null;

  if (trust && trustList && trustList.children.length && !reduceMotion) {
    var track = doc.createElement("div");
    track.className = "vk-trust__track";
    trustList.parentNode.insertBefore(track, trustList);

    var clone = trustList.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");

    track.appendChild(trustList);
    track.appendChild(clone);
    trust.classList.add("is-marquee");
  }

  /* ---------- سال جاری در پابرگ (تقویم هجری شمسی) ---------- */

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
