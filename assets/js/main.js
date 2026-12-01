/* ============================================================
   Wedding invitation · interactions
   All copy and data come from assets/js/config.js
   ============================================================ */
(function () {
  "use strict";

  var CONFIG = window.WEDDING_CONFIG || {};
  var html = document.documentElement;

  html.classList.remove("no-js");
  html.classList.add("has-js");

  /* ---------- 우클릭 / 길게 누르기 방지 ---------- */
  document.addEventListener("contextmenu", function (event) {
    event.preventDefault();
  }, true);
  document.addEventListener("dragstart", function (event) {
    event.preventDefault();
  }, true);
  document.addEventListener("selectstart", function (event) {
    var target = event.target;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
    event.preventDefault();
  }, true);

  /* ---------- tiny helpers ---------- */

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function get(path, fallback) {
    var value = path.split(".").reduce(function (obj, key) {
      return obj == null ? undefined : obj[key];
    }, CONFIG);
    return value == null ? fallback : value;
  }

  function safe(name, fn) {
    try {
      fn();
    } catch (error) {
      console.error("[invitation] " + name + " failed:", error);
    }
  }

  function setText(el, value) {
    if (el && value != null) el.textContent = value;
  }

  /* Slot-machine animation for numeric text. */
  function renderSlotNumber(el, numberStr, options) {
    options = options || {};
    if (!el || !numberStr) return;

    var prefix = options.prefix || "";
    var suffix = options.suffix || "";
    var ariaLabel = options.ariaLabel || (prefix + numberStr + suffix);
    var baseDuration = options.baseDuration || 1600;
    var stagger = options.stagger == null ? 220 : options.stagger;

    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      el.textContent = prefix + numberStr + suffix;
      return;
    }

    el.textContent = "";
    if (prefix) el.appendChild(document.createTextNode(prefix));
    el.setAttribute("aria-label", ariaLabel);
    el.classList.add("together__days--slots");

    var slots = [];
    numberStr.split("").forEach(function (ch, idx) {
      var digit = parseInt(ch, 10);
      if (isNaN(digit)) { el.appendChild(document.createTextNode(ch)); return; }
      var slot = document.createElement("span");
      slot.className = "digit-slot";
      var strip = document.createElement("span");
      strip.className = "digit-slot__strip";
      strip.setAttribute("aria-hidden", "true");
      var reel = [];
      var cycles = 2 + idx;
      for (var c = 0; c < cycles; c++) for (var n = 0; n < 10; n++) reel.push(n);
      for (var m = 0; m <= digit; m++) reel.push(m);
      reel.forEach(function (num) {
        var s = document.createElement("span");
        s.className = "digit-slot__num";
        s.textContent = String(num);
        strip.appendChild(s);
      });
      slot.appendChild(strip);
      el.appendChild(slot);
      slots.push({ strip: strip, targetIndex: reel.length - 1 });
    });
    if (suffix) el.appendChild(document.createTextNode(suffix));

    function animate() {
      var h = slots[0] && slots[0].strip.children[0] ? slots[0].strip.children[0].getBoundingClientRect().height : 0;
      if (!h) { requestAnimationFrame(animate); return; }
      slots.forEach(function (item, idx) {
        var duration = baseDuration + idx * stagger;
        item.strip.style.transition = "transform " + duration + "ms cubic-bezier(0.22, 1, 0.36, 1)";
        item.strip.style.transform = "translateY(-" + (item.targetIndex * h) + "px)";
      });
    }

    var played = false;
    function play() { if (played) return; played = true; requestAnimationFrame(function () { requestAnimationFrame(animate); }); }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { if (entry.isIntersecting) { play(); io.disconnect(); } });
      }, { threshold: 0.3 });
      io.observe(el);
    } else {
      play();
    }
  }

  function setHref(el, href) {
    if (el && href) el.setAttribute("href", href);
  }

  function digits(value) {
    return String(value || "").replace(/[^0-9+]/g, "");
  }

  function isMobile() {
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  }

  function isIOS() {
    return /iPhone|iPad|iPod/i.test(navigator.userAgent);
  }

  function publicUrl() {
    var shareUrl = String(get("share.url", "") || "").trim();
    if (shareUrl) return shareUrl;

    var siteUrl = String(get("site.url", "") || "").trim();
    if (siteUrl && !/YOUR-DOMAIN/i.test(siteUrl)) {
      return siteUrl.replace(/\/+$/, "") + "/";
    }

    return window.location.href.split("#")[0];
  }

  function absoluteUrl(path) {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;

    var siteUrl = String(get("site.url", "") || "").trim();
    var base =
      siteUrl && !/YOUR-DOMAIN/i.test(siteUrl)
        ? siteUrl.replace(/\/+$/, "") + "/"
        : window.location.href;

    try {
      return new URL(path, base).href;
    } catch (error) {
      return path;
    }
  }

  var toastTimer = null;

  function toast(message) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove("is-visible");
    }, 2800);
  }

  function copyText(text) {
    if (!text) return Promise.resolve(false);

    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return legacyCopy(text);
        }
      );
    }

    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "-9999px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, area.value.length);

    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (error) {
      ok = false;
    }
    area.remove();
    return ok;
  }

  function formatKoreanDate(value) {
    var date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    var parts = new Intl.DateTimeFormat("ko-KR", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(date);

    var map = {};
    parts.forEach(function (part) {
      map[part.type] = part.value;
    });
    return map.year + "." + map.month + "." + map.day;
  }

  /* ---------- bind config text ---------- */

  safe("bind text", function () {
    $$("[data-bind]").forEach(function (el) {
      var value = get(el.getAttribute("data-bind"));
      if (typeof value === "string") el.textContent = value;
    });
    if (get("site.title")) document.title = get("site.title");
  });

  safe("theme color", function () {
    var meta = $('meta[name="theme-color"]');
    if (meta && get("site.themeColor")) meta.setAttribute("content", get("site.themeColor"));
  });

  safe("dev theme picker", function () {
    var toggle = $("#devThemeToggle");
    var panel = $("#devThemePanel");
    var options = $$(".dev-theme__option");
    if (!toggle || !panel || !options.length) return;

    var THEME_COLORS = { blossom: "#FDF4F7", olive: "#F6F8F2", sky: "#F4F8FB" };
    var STORAGE_KEY = "wedding-theme";

    function apply(theme) {
      if (theme === "blossom") html.removeAttribute("data-theme");
      else html.setAttribute("data-theme", theme);

      options.forEach(function (button) {
        button.classList.toggle(
          "is-active",
          button.getAttribute("data-theme-value") === theme
        );
      });

      var meta = $('meta[name="theme-color"]');
      if (meta && THEME_COLORS[theme]) meta.setAttribute("content", THEME_COLORS[theme]);

      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch (error) {
        /* storage unavailable */
      }
    }

    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "테마 선택 열기" : "테마 선택 닫기");
      panel.hidden = open;
    });

    options.forEach(function (button) {
      button.addEventListener("click", function () {
        apply(button.getAttribute("data-theme-value"));
      });
    });

    var saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      /* storage unavailable */
    }
    if (saved && THEME_COLORS[saved]) apply(saved);
  });

  safe("footer", function () {
    var copy = $(".footer__copy");
    if (copy) {
      copy.textContent = "© " + get("footer.copyright", "2027 SANGHUN & GAYEON");
    }
  });

  /* ---------- hero ---------- */

  safe("hero", function () {
    var image = $("#heroImage");
    if (image && get("hero.image")) {
      image.src = get("hero.image");
      image.alt = get("hero.alt", "");
    }
    var wide = $("#heroWideSource");
    if (wide && get("hero.wideImage")) wide.setAttribute("srcset", get("hero.wideImage"));
  });

  safe("handwriting", function () {
    var holder = $("#heroHandwriting");
    if (!holder) return;
    fetch("assets/img/handwriting.svg")
      .then(function (response) {
        if (!response.ok) throw new Error("not ok");
        return response.text();
      })
      .then(function (svg) {
        holder.innerHTML = svg;
      })
      .catch(function () {
        holder.textContent = "Our\nWedding Day!";
      });
  });

  safe("cherry blossoms", function () {
    var holder = $("#heroPetals");
    if (!holder) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var count = window.innerWidth < 768 ? 14 : 22;
    var fragment = document.createDocumentFragment();
    for (var i = 0; i < count; i += 1) {
      var petal = document.createElement("span");
      petal.className = "petal";
      var size = 9 + Math.random() * 10;
      var delay = Math.random() * 7;
      var duration = 7 + Math.random() * 5;
      var opacity = (0.55 + Math.random() * 0.3).toFixed(2);
      var startX = (-18 + Math.random() * 24).toFixed(1);
      var startY = (-16 + Math.random() * 6).toFixed(1);
      var midX = (28 + Math.random() * 24).toFixed(1);
      var midY = (34 + Math.random() * 22).toFixed(1);
      var endX = (68 + Math.random() * 26).toFixed(1);
      var endY = (96 + Math.random() * 20).toFixed(1);
      var rot0 = (Math.random() * 60 - 30).toFixed(1);
      var rotMid = (120 + Math.random() * 180).toFixed(1);
      var rotEnd = (300 + Math.random() * 260).toFixed(1);
      petal.style.setProperty("--size", size.toFixed(1) + "px");
      petal.style.setProperty("--delay", delay.toFixed(2) + "s");
      petal.style.setProperty("--duration", duration.toFixed(2) + "s");
      petal.style.setProperty("--opacity", opacity);
      petal.style.setProperty("--startX", startX + "vw");
      petal.style.setProperty("--startY", startY + "vh");
      petal.style.setProperty("--midX", midX + "vw");
      petal.style.setProperty("--midY", midY + "vh");
      petal.style.setProperty("--endX", endX + "vw");
      petal.style.setProperty("--endY", endY + "vh");
      petal.style.setProperty("--rot0", rot0 + "deg");
      petal.style.setProperty("--rotMid", rotMid + "deg");
      petal.style.setProperty("--rotEnd", rotEnd + "deg");
      fragment.appendChild(petal);
    }
    holder.appendChild(fragment);
  });

  /* ---------- phones ---------- */

  safe("contacts", function () {
    var groom = get("couple.groom", {});
    var bride = get("couple.bride", {});

    setHref($("#groomCall"), "tel:" + digits(groom.phone));
    setHref($("#groomSms"), "sms:" + digits(groom.phone));
    setHref($("#brideCall"), "tel:" + digits(bride.phone));
    setHref($("#brideSms"), "sms:" + digits(bride.phone));

    var venueTel = $("#venueTel");
    if (venueTel) {
      venueTel.href = "tel:" + digits(get("wedding.phone", ""));
      setText(venueTel.querySelector("span"), get("wedding.phone", ""));
    }
  });

  safe("couple photos", function () {
    var groom = get("couple.groom", {});
    var bride = get("couple.bride", {});
    var photos = $$(".person__photo img");
    if (photos[0]) {
      if (groom.photo) photos[0].src = groom.photo;
      if (groom.fullName) photos[0].alt = groom.fullName + " 대표 사진";
    }
    if (photos[1]) {
      if (bride.photo) photos[1].src = bride.photo;
      if (bride.fullName) photos[1].alt = bride.fullName + " 대표 사진";
    }
  });

  /* ---------- D-day ---------- */

  function daysUntilWedding() {
    var target = new Date(get("wedding.dateISO", ""));
    if (Number.isNaN(target.getTime())) return null;

    var formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    });

    function utcDay(date) {
      var map = {};
      formatter.formatToParts(date).forEach(function (part) {
        map[part.type] = part.value;
      });
      return Date.UTC(Number(map.year), Number(map.month) - 1, Number(map.day));
    }

    return Math.round((utcDay(target) - utcDay(new Date())) / 86400000);
  }

  safe("d-day", function () {
    var days = daysUntilWedding();
    if (days == null) return;

    var label = days > 0 ? "D-" + days : days === 0 ? "D-DAY" : "D+" + Math.abs(days);
    setText($("#heroDday"), label);

    var dayEl = $("#dayDday");
    if (!dayEl) return;
    var match = label.match(/(\d+)/);
    if (!match) { setText(dayEl, label); return; }
    var numberStr = match[1];
    var prefix = label.slice(0, match.index);
    var suffix = label.slice(match.index + numberStr.length);
    renderSlotNumber(dayEl, numberStr, { prefix: prefix, suffix: suffix, ariaLabel: label });
  });

  safe("together days", function () {
    var start = new Date("2025-08-30T00:00:00+09:00");
    if (Number.isNaN(start.getTime())) return;
    var formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    });
    function utcDay(date) {
      var map = {};
      formatter.formatToParts(date).forEach(function (part) { map[part.type] = part.value; });
      return Date.UTC(Number(map.year), Number(map.month) - 1, Number(map.day));
    }
    var days = Math.max(0, Math.floor((utcDay(new Date()) - utcDay(start)) / 86400000));
    var el = $("#togetherDays");
    if (!el) return;

    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var text = String(days);

    if (reduceMotion) {
      setText(el, text);
      return;
    }

    el.textContent = "";
    el.classList.add("together__days--slots");
    el.setAttribute("aria-label", text + "일");
    var slots = [];

    text.split("").forEach(function (ch, idx) {
      var digit = parseInt(ch, 10);
      var slot = document.createElement("span");
      slot.className = "digit-slot";
      var strip = document.createElement("span");
      strip.className = "digit-slot__strip";
      strip.setAttribute("aria-hidden", "true");
      // Build reel: a few full 0-9 cycles + 0..digit for landing
      var reel = [];
      var cycles = 2 + idx; // stagger cycles per digit
      for (var c = 0; c < cycles; c++) {
        for (var n = 0; n < 10; n++) reel.push(n);
      }
      for (var m = 0; m <= digit; m++) reel.push(m);
      reel.forEach(function (num) {
        var s = document.createElement("span");
        s.className = "digit-slot__num";
        s.textContent = String(num);
        strip.appendChild(s);
      });
      slot.appendChild(strip);
      el.appendChild(slot);
      slots.push({ strip: strip, targetIndex: reel.length - 1 });
    });

    function animate() {
      var h = slots[0] && slots[0].strip.children[0] ? slots[0].strip.children[0].getBoundingClientRect().height : 0;
      if (!h) {
        requestAnimationFrame(animate);
        return;
      }
      slots.forEach(function (item, idx) {
        var duration = 1600 + idx * 220;
        item.strip.style.transition = "transform " + duration + "ms cubic-bezier(0.22, 1, 0.36, 1)";
        item.strip.style.transform = "translateY(-" + (item.targetIndex * h) + "px)";
      });
    }

    var played = false;
    function play() {
      if (played) return;
      played = true;
      // ensure layout settled
      requestAnimationFrame(function () { requestAnimationFrame(animate); });
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            play();
            io.disconnect();
          }
        });
      }, { threshold: 0.3 });
      io.observe(el);
    } else {
      play();
    }
  });

  /* ---------- mini calendar ---------- */

  function weddingParts() {
    var date = new Date(get("wedding.dateISO", ""));
    if (Number.isNaN(date.getTime())) return null;

    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "numeric",
      day: "numeric"
    }).formatToParts(date);

    var map = {};
    parts.forEach(function (part) {
      map[part.type] = part.value;
    });
    return {
      year: Number(map.year),
      month: Number(map.month),
      day: Number(map.day)
    };
  }

  safe("mini calendar", function () {
    var holder = $("#miniCalendar");
    var info = weddingParts();
    if (!holder || !info) return;

    var weekdays = ["S", "M", "T", "W", "T", "F", "S"];
    var fragment = document.createDocumentFragment();

    weekdays.forEach(function (name) {
      var cell = document.createElement("span");
      cell.className = "cal-weekday";
      cell.textContent = name;
      fragment.appendChild(cell);
    });

    var firstDay = new Date(Date.UTC(info.year, info.month - 1, 1)).getUTCDay();
    var lastDate = new Date(Date.UTC(info.year, info.month, 0)).getUTCDate();

    for (var blank = 0; blank < firstDay; blank += 1) {
      var empty = document.createElement("span");
      empty.className = "cal-day cal-day--empty";
      empty.setAttribute("aria-hidden", "true");
      fragment.appendChild(empty);
    }

    for (var day = 1; day <= lastDate; day += 1) {
      var cell = document.createElement("span");
      var weekday = (firstDay + day - 1) % 7;
      cell.className = "cal-day";
      if (weekday === 0) cell.classList.add("cal-day--sun");
      if (weekday === 6) cell.classList.add("cal-day--sat");

      if (day === info.day) {
        cell.classList.add("cal-day--wedding");
        cell.setAttribute("aria-label", info.month + "월 " + day + "일, 결혼식");

        var heart = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        heart.setAttribute("viewBox", "0 0 24 24");
        heart.setAttribute("aria-hidden", "true");
        heart.setAttribute("class", "cal-day__heart");
        var heartPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        heartPath.setAttribute(
          "d",
          "M20.8 5.7a5.2 5.2 0 0 0-7.4 0L12 7.1l-1.4-1.4a5.2 5.2 0 1 0-7.4 7.4L12 21l8.8-7.9a5.2 5.2 0 0 0 0-7.4Z"
        );
        heart.appendChild(heartPath);
        cell.appendChild(heart);

        var number = document.createElement("span");
        number.className = "cal-day__num";
        number.textContent = String(day);
        cell.appendChild(number);
      } else {
        cell.textContent = String(day);
      }

      fragment.appendChild(cell);
    }

    holder.innerHTML = "";
    holder.appendChild(fragment);
    holder.setAttribute(
      "aria-label",
      info.year + "년 " + info.month + "월 달력, " + info.day + "일이 결혼식 날짜입니다."
    );

    var monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    var head = $(".calendar-card__head span:first-child");
    if (head) head.textContent = monthNames[info.month - 1] + " " + info.year;
  });

  /* ---------- add to calendar ---------- */

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function utcStamp(date) {
    return (
      date.getUTCFullYear() +
      pad2(date.getUTCMonth() + 1) +
      pad2(date.getUTCDate()) +
      "T" +
      pad2(date.getUTCHours()) +
      pad2(date.getUTCMinutes()) +
      pad2(date.getUTCSeconds()) +
      "Z"
    );
  }

  function icsEscape(value) {
    return String(value || "")
      .replace(/\\/g, "\\\\")
      .replace(/\r?\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  safe("calendar", function () {
    var start = new Date(get("wedding.dateISO", ""));
    if (Number.isNaN(start.getTime())) return;

    var duration = Number(get("wedding.durationMinutes", 120)) || 120;
    var end = new Date(start.getTime() + duration * 60000);
    var title = get("calendar.eventTitle", "결혼식");
    var description = get("calendar.description", "");
    var location =
      get("wedding.venue", "") +
      " " +
      get("wedding.address", "") +
      (get("wedding.addressDetail") ? " " + get("wedding.addressDetail") : "");

    var addButton = $("#calendarAdd");
    if (!addButton) return;

    addButton.addEventListener("click", function () {
      var stamp = new Date();
      var reminder = Number(get("calendar.reminderMinutes", 1440)) || 1440;
      var lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Wedding Invitation//KO",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        "UID:wedding-" + start.getTime() + "@" + (window.location.hostname || "invitation"),
        "DTSTAMP:" + utcStamp(stamp),
        "DTSTART:" + utcStamp(start),
        "DTEND:" + utcStamp(end),
        "SUMMARY:" + icsEscape(title),
        "DESCRIPTION:" + icsEscape(description),
        "LOCATION:" + icsEscape(location),
        "BEGIN:VALARM",
        "TRIGGER:-PT" + reminder + "M",
        "ACTION:DISPLAY",
        "DESCRIPTION:" + icsEscape(title),
        "END:VALARM",
        "END:VEVENT",
        "END:VCALENDAR"
      ];

      var blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);

      if (isMobile()) {
        var opened = window.open(url, "_blank");
        if (!opened) window.location.href = url;
      } else {
        var link = document.createElement("a");
        link.href = url;
        link.download = "wedding-invitation.ics";
        document.body.appendChild(link);
        link.click();
        link.remove();
      }

      window.setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 30000);
      toast("캘린더에 추가 화면을 열었어요.");
    });
  });

  /* ---------- gallery ---------- */

  var galleryPhotos = [];
  var galleryInitial = 6;
  var lightboxItems = [];
  var lightboxIndex = 0;
  var lastFocused = null;
  var closeTimer = null;
  var lightboxAnimating = false;

  function allGalleryButtons() {
    var grid = $("#galleryGrid");
    if (!grid) return [];
    return $$(".gallery-item", grid);
  }

  safe("gallery", function () {
    var grid = $("#galleryGrid");
    if (!grid) return;

    galleryPhotos = Array.isArray(get("gallery.photos", [])) ? get("gallery.photos", []) : [];
    galleryInitial = Math.max(1, Number(get("gallery.initialCount", 6)) || 6);
    if (!galleryPhotos.length) return;

    var fragment = document.createDocumentFragment();

    galleryPhotos.forEach(function (photo, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "gallery-item";
      button.setAttribute("aria-label", (photo.alt || "사진 " + (index + 1)) + " 크게 보기");
      button.dataset.index = String(index);
      if (index >= galleryInitial) button.classList.add("is-collapsed");

      var image = document.createElement("img");
      image.src = photo.src;
      image.alt = photo.alt || "웨딩 사진 " + (index + 1);
      image.width = 900;
      image.height = 1200;
      image.loading = index < galleryInitial ? "eager" : "lazy";
      image.decoding = "async";

      button.appendChild(image);
      fragment.appendChild(button);

      button.addEventListener("click", function () {
        openLightbox(index);
      });
    });

    grid.innerHTML = "";
    grid.appendChild(fragment);

    var more = $("#galleryMore");
    var moreLabel = $("#galleryMoreLabel");
    var moreCount = $("#galleryMoreCount");
    var end = $("#galleryEnd");
    var expanded = false;

    function renderMoreState() {
      var remaining = Math.max(0, galleryPhotos.length - galleryInitial);
      if (more) {
        more.hidden = remaining === 0;
        more.setAttribute("aria-expanded", expanded ? "true" : "false");
      }
      if (moreLabel) {
        moreLabel.textContent = expanded
          ? get("gallery.collapseLabel", "사진 접기")
          : get("gallery.moreLabel", "사진 더보기");
      }
      if (moreCount) {
        moreCount.textContent = expanded
          ? galleryPhotos.length + "장"
          : remaining > 0
          ? "+" + remaining
          : "";
      }
      if (end) {
        end.hidden = remaining === 0 ? false : !expanded;
        end.textContent = get("gallery.endText", "소중한 순간들을 담았습니다.");
      }
    }

    renderMoreState();

    if (more) {
      more.addEventListener("click", function () {
        expanded = !expanded;
        $$(".gallery-item", grid).forEach(function (button, index) {
          var shouldCollapse = !expanded && index >= galleryInitial;
          button.classList.toggle("is-collapsed", shouldCollapse);
        });
        renderMoreState();
        if (!expanded) {
          var section = $("#gallery");
          if (section) {
            var top = section.getBoundingClientRect().top + window.pageYOffset - 20;
            if (window.pageYOffset > top) window.scrollTo({ top: top, behavior: "smooth" });
          }
        }
      });
    }
  });

  /* ---------- lightbox ---------- */

  function openLightbox(sourceIndex) {
    var box = $("#lightbox");
    if (!box) return;

    var buttons = allGalleryButtons();
    var startIndex = -1;
    buttons.forEach(function (button, index) {
      if (Number(button.dataset.index) === sourceIndex) startIndex = index;
    });
    if (startIndex < 0) return;

    lightboxItems = buttons;
    lightboxIndex = startIndex;
    lastFocused = document.activeElement;

    window.clearTimeout(closeTimer);
    box.hidden = false;
    window.requestAnimationFrame(function () {
      box.classList.add("is-open");
    });
    document.body.classList.add("is-locked");
    renderLightbox();

    var close = $("#lightboxClose");
    if (close) window.setTimeout(function () { close.focus(); }, 60);
  }

  function renderLightbox() {
    var image = $("#lightboxImage");
    var count = $("#lightboxCount");
    var box = $("#lightbox");
    if (!image || !lightboxItems.length) return;

    var button = lightboxItems[lightboxIndex];
    var photo = galleryPhotos[Number(button.dataset.index)];
    if (!photo) return;

    image.src = photo.src;
    image.alt = photo.alt || "웨딩 사진";
    setText(count, lightboxIndex + 1 + " / " + lightboxItems.length);
    if (box) box.classList.toggle("is-single", lightboxItems.length <= 1);

    [lightboxIndex - 1, lightboxIndex + 1].forEach(function (index) {
      var wrapped = (index + lightboxItems.length) % lightboxItems.length;
      var item = galleryPhotos[Number(lightboxItems[wrapped].dataset.index)];
      if (item) {
        var preload = new Image();
        preload.src = item.src;
      }
    });
  }

  function stepLightbox(direction) {
    if (lightboxItems.length <= 1 || lightboxAnimating) return;
    lightboxAnimating = true;
    var image = $("#lightboxImage");
    var inX = direction > 0 ? "100%" : "-100%";

    lightboxIndex = (lightboxIndex + direction + lightboxItems.length) % lightboxItems.length;
    renderLightbox();

    if (image) {
      image.style.transition = "none";
      image.style.transform = "translateX(" + inX + ")";
      image.style.opacity = "1";
      void image.offsetWidth;
      image.style.transition = "transform 0.22s ease";
      image.style.transform = "translateX(0)";
    }

    window.setTimeout(function () {
      lightboxAnimating = false;
    }, 240);
  }

  function closeLightbox() {
    var box = $("#lightbox");
    if (!box || box.hidden) return;

    box.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(function () {
      box.hidden = true;
    }, 380);

    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus({ preventScroll: true });
    }
  }

  safe("lightbox", function () {
    var box = $("#lightbox");
    if (!box) return;

    var close = $("#lightboxClose");
    var prev = $("#lightboxPrev");
    var next = $("#lightboxNext");

    if (close) close.addEventListener("click", closeLightbox);
    if (prev) prev.addEventListener("click", function () { stepLightbox(-1); });
    if (next) next.addEventListener("click", function () { stepLightbox(1); });

    $$("[data-lightbox-close]", box).forEach(function (el) {
      el.addEventListener("click", closeLightbox);
    });

    document.addEventListener("keydown", function (event) {
      if (box.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepLightbox(1);
      } else if (event.key === "Tab") {
        var focusable = [close, prev, next].filter(function (el) {
          return el && el.offsetParent !== null;
        });
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    var figure = $(".lightbox__figure", box);
    var touchX = 0;
    var touchY = 0;

    if (figure) {
      var image = $("#lightboxImage");
      var dragStartX = 0;
      var dragX = 0;
      var isDragging = false;

      function dragStart(event) {
        if (lightboxAnimating || box.hidden) return;
        isDragging = true;
        dragStartX = event.clientX;
        dragX = 0;
        if (image) {
          image.style.transition = "none";
          image.style.transform = "translateX(0)";
          image.style.opacity = "1";
        }
        try {
          figure.setPointerCapture(event.pointerId);
        } catch (error) {}
      }

      function dragMove(event) {
        if (!isDragging) return;
        dragX = event.clientX - dragStartX;
        if (image) image.style.transform = "translateX(" + dragX + "px)";
      }

      function dragEnd() {
        if (!isDragging) return;
        isDragging = false;
        if (Math.abs(dragX) > 60) {
          stepLightbox(dragX < 0 ? 1 : -1);
        } else if (image) {
          image.style.transition = "transform 0.24s ease";
          image.style.transform = "translateX(0)";
        }
        dragX = 0;
      }

      figure.addEventListener("pointerdown", dragStart);
      figure.addEventListener("pointermove", dragMove);
      figure.addEventListener("pointerup", dragEnd);
      figure.addEventListener("pointercancel", dragEnd);
    }
  });

  /* ---------- BGM ---------- */

  safe("bgm", function () {
    var audio = $("#bgmAudio");
    var button = $("#bgmToggle");
    if (!audio || !button) return;

    var targetVolume = Math.min(1, Math.max(0, Number(get("bgm.volume", 0.34)) || 0.34));
    var source = get("bgm.src", "");
    var fallback = get("bgm.fallbackSrc", "");
    var fadeTimer = null;
    var fallbackApplied = false;
    var on = true;

    audio.loop = true;
    audio.volume = 0;
    if (source) audio.src = source;

    setText($(".bgm-toggle__label", button), get("bgm.label", "BGM"));

    function fadeTo(target, duration, done) {
      window.clearInterval(fadeTimer);
      var from = audio.volume;
      var steps = Math.max(1, Math.round(duration / 50));
      var step = 0;
      fadeTimer = window.setInterval(function () {
        step += 1;
        var value = from + (target - from) * (step / steps);
        audio.volume = Math.min(1, Math.max(0, value));
        if (step >= steps) {
          window.clearInterval(fadeTimer);
          fadeTimer = null;
          if (typeof done === "function") done();
        }
      }, 50);
    }

    function updateUI() {
      var playing = on && !audio.paused;
      button.classList.toggle("is-paused", !playing);
      button.classList.toggle("is-playing", playing);
      button.setAttribute("aria-pressed", playing ? "true" : "false");
      button.setAttribute("aria-label", playing ? "배경음악 끄기" : "배경음악 켜기");
    }

    function hideHint() {
      var toastEl = $("#toast");
      if (toastEl) toastEl.classList.remove("is-visible");
    }

    function showHint() {
      toast(get("bgm.hint", "화면을 한 번 터치하면 음악이 재생돼요"));
    }

    var gestureArmed = false;

    function armGesture() {
      if (gestureArmed) return;
      gestureArmed = true;

      function handler(event) {
        if (event.target && event.target.closest && event.target.closest("#bgmToggle")) {
          cleanup();
          return;
        }
        cleanup();
        if (on && audio.paused) start();
      }

      function cleanup() {
        window.removeEventListener("pointerdown", handler, true);
        window.removeEventListener("keydown", handler, true);
        window.removeEventListener("touchstart", handler, true);
        gestureArmed = false;
      }

      window.addEventListener("pointerdown", handler, true);
      window.addEventListener("keydown", handler, true);
      window.addEventListener("touchstart", handler, true);
    }

    function start() {
      on = true;
      updateUI();
      var promise = audio.play();
      if (promise && typeof promise.then === "function") {
        promise.then(
          function () {
            hideHint();
            fadeTo(targetVolume, Number(get("bgm.fadeMs", 1500)) || 1300);
            updateUI();
          },
          function (error) {
            updateUI();
            if (error && error.name === "NotAllowedError") {
              showHint();
              armGesture();
            } else if (!error || error.name !== "NotSupportedError") {
              console.warn("[invitation] BGM could not play:", error);
            }
          }
        );
      }
    }

    function stop() {
      on = false;
      updateUI();
      fadeTo(0, 420, function () {
        audio.pause();
        updateUI();
      });
    }

    button.addEventListener("click", function () {
      hideHint();
      if (!on || audio.paused) start();
      else stop();
    });

    audio.addEventListener("play", updateUI);
    audio.addEventListener("pause", updateUI);

    audio.addEventListener("error", function () {
      if (!fallbackApplied && fallback && fallback !== source) {
        fallbackApplied = true;
        audio.src = fallback;
        audio.load();
        if (on) start();
        return;
      }
      console.warn("[invitation] BGM file is unavailable.");
      button.hidden = true;
      hideHint();
    });

    updateUI();
    start();
  });

  /* ---------- directions ---------- */

  safe("directions", function () {
    var subway = $("#subwayInfo");
    if (subway) {
      var subwayRows = get("directions.subway", []);
      subway.innerHTML = "";
      if (Array.isArray(subwayRows)) {
        var groups = [];
        subwayRows.forEach(function (item) {
          var text = item.text || "";
          var last = groups[groups.length - 1];
          if (last && last.text === text) {
            last.lines.push(item.line || "");
            last.colors.push(item.color);
          } else {
            groups.push({ lines: [item.line || ""], colors: [item.color], text: text });
          }
        });
        groups.forEach(function (group, gi) {
          var row = document.createElement("div");
          row.className = "transit-row";
          group.lines.forEach(function (line, idx) {
            var badge = document.createElement("span");
            badge.className = "line-badge";
            badge.textContent = line;
            if (group.colors[idx]) badge.style.background = group.colors[idx];
            row.appendChild(badge);
          });
          var text = document.createElement("span");
          text.textContent = group.text || "";
          text.style.whiteSpace = "pre-line";
          if (gi > 0) {
            text.style.marginLeft = "30px";
          }
          row.appendChild(text);
          subway.appendChild(row);
        });
      }
    }

    var bus = $("#busInfo");
    if (bus) {
      var busStops = get("directions.bus", []);
      bus.innerHTML = "";
      if (Array.isArray(busStops)) {
        busStops.forEach(function (item) {
          var stop = document.createElement("p");
          stop.className = "bus-stop";
          stop.textContent = item.stop || "";
          var routes = document.createElement("p");
          routes.className = "bus-routes";
          routes.textContent = item.routes || "";
          bus.appendChild(stop);
          bus.appendChild(routes);
        });
      }
    }

    function renderList(selector, values) {
      var holder = $(selector);
      if (!holder) return;
      holder.innerHTML = "";
      if (!Array.isArray(values)) return;
      var list = document.createElement("ul");
      list.className = "dot-list";
      values.forEach(function (value) {
        var item = document.createElement("li");
        item.textContent = value;
        list.appendChild(item);
      });
      holder.appendChild(list);
    }

    renderList("#parkingInfo", get("directions.parking", []));
    renderList("#ktxInfo", get("directions.ktx", []));

    var hall = get("wedding.hall", "");
    var hallEl = $("#locationHall");
    if (hall && hallEl) {
      hallEl.textContent = hall;
      hallEl.hidden = false;
    }
  });

  /* ---------- maps / address ---------- */

  safe("maps", function () {
    var venue = get("wedding.venue", "로얄파크컨벤션");
    var lat = get("wedding.lat", 37.5369663);
    var lng = get("wedding.lng", 126.9754187);
    var encoded = encodeURIComponent(venue);

    var naver = $("#mapNaver");
    if (naver) {
      naver.href =
        get("wedding.map.naver") ||
        "https://map.naver.com/p/search/" + encoded;
    }

    function launch(scheme, storeUrl, webUrl, note) {
      if (!isMobile()) {
        if (note) toast(note);
        if (webUrl) window.open(webUrl, "_blank", "noopener");
        return;
      }

      var left = false;
      function onVisibility() {
        if (document.hidden) left = true;
      }
      document.addEventListener("visibilitychange", onVisibility);

      window.setTimeout(function () {
        document.removeEventListener("visibilitychange", onVisibility);
        if (!left && !document.hidden && storeUrl) {
          window.location.href = storeUrl;
        }
      }, 1500);

      window.location.href = scheme;
    }

    var tmap = $("#mapTmap");
    if (tmap) {
      tmap.addEventListener("click", function () {
        var store = isIOS()
          ? get("wedding.map.tmapIos")
          : get("wedding.map.tmapAndroid");
        launch(
          get("wedding.map.tmapScheme"),
          store,
          "https://map.naver.com/p/search/" + encoded,
          "PC에서는 네이버 지도로 길안내를 열어요."
        );
      });
    }

    var kakao = $("#mapKakao");
    if (kakao) {
      kakao.addEventListener("click", function () {
        var store = isIOS()
          ? "https://apps.apple.com/kr/app/id417698849"
          : "https://play.google.com/store/apps/details?id=com.locnall.KimGiSa";
        launch(
          get("wedding.map.kakaoScheme"),
          store,
          get("wedding.map.kakao") ||
            "https://map.kakao.com/link/to/" + encoded + "," + lat + "," + lng,
          "PC에서는 카카오맵으로 길안내를 열어요."
        );
      });
    }

    var copy = $("#copyAddress");
    if (copy) {
      copy.addEventListener("click", function () {
        var address =
          get("wedding.address", "") +
          (get("wedding.addressDetail") ? " " + get("wedding.addressDetail") : "");
        copyText(address).then(function (ok) {
          toast(ok ? "주소를 복사했어요." : "주소 복사에 실패했어요.");
        });
      });
    }
  });

  /* ---------- guestbook ---------- */

  safe("guestbook", function () {
    var form = $("#guestbookForm");
    if (!form) return;

    var list = $("#guestbookList");
    var empty = $("#guestbookEmpty");
    var count = $("#guestbookCount");
    var nameInput = $("#guestName");
    var messageInput = $("#guestMessage");
    var counter = $("#guestCounter");
    var messageBox = $("#guestFormMessage");
    var submit = $("#guestSubmit");
    var modeNote = $("#guestbookMode");
    var retry = $("#guestbookRetry");

    var settings = get("guestbook", {});
    var maxName = Number(settings.maxNameLength || 20);
    var maxMessage = Number(settings.maxMessageLength || 200);
    var rateSeconds = Number(settings.rateLimitSeconds || 20);
    var table = settings.table || "guestbook";
    var baseUrl = String(settings.supabaseUrl || "").replace(/\/+$/, "");
    var anonKey = String(settings.supabaseAnonKey || "");
    var remote = /^https?:\/\//i.test(baseUrl) && anonKey.length > 20;
    var storageKey = "wedding-guestbook-demo-v1";
    var rateKey = "wedding-guestbook-last-post";
    var entries = [];

    nameInput.maxLength = maxName;
    messageInput.maxLength = maxMessage;

    if (modeNote) {
      if (!remote) {
        modeNote.textContent = settings.demoNotice || "체험 모드 · 지금 남긴 글은 이 브라우저에만 저장됩니다.";
        modeNote.hidden = false;
      } else {
        modeNote.hidden = true;
      }
    }

    function updateCounter() {
      if (counter) {
        counter.textContent = messageInput.value.length + " / " + maxMessage;
      }
    }
    updateCounter();
    messageInput.addEventListener("input", updateCounter);

    function headers(extra) {
      var base = {
        apikey: anonKey,
        Authorization: "Bearer " + anonKey
      };
      return Object.assign(base, extra || {});
    }

    function fetchRemote() {
      var url =
        baseUrl +
        "/rest/v1/" +
        encodeURIComponent(table) +
        "?select=id,name,message,created_at&order=created_at.desc&limit=200";

      var controller = new AbortController();
      var timeout = window.setTimeout(function () { controller.abort(); }, 12000);

      return fetch(url, { headers: headers(), signal: controller.signal })
        .then(function (response) {
          if (!response.ok) {
            return response.text().then(function (text) {
              throw new Error("guestbook GET " + response.status + ": " + text);
            });
          }
          return response.json();
        })
        .finally(function () {
          window.clearTimeout(timeout);
        });
    }

    function readLocal() {
      try {
        var raw = window.localStorage.getItem(storageKey);
        var parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        return [];
      }
    }

    function writeLocal(items) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(items.slice(0, 200)));
      } catch (error) {
        /* storage may be unavailable in private mode */
      }
    }

    function makeItem(entry, isNew) {
      var li = document.createElement("li");
      li.className = "guestbook-item" + (isNew ? " is-new" : "");

      var avatar = document.createElement("span");
      avatar.className = "guestbook-item__avatar";
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = String(entry.name || "?").trim().charAt(0) || "?";

      var body = document.createElement("div");
      body.className = "guestbook-item__body";

      var meta = document.createElement("div");
      meta.className = "guestbook-item__meta";

      var name = document.createElement("span");
      name.className = "guestbook-item__name";
      name.textContent = entry.name || "";

      var date = document.createElement("span");
      date.className = "guestbook-item__date";
      date.textContent = formatKoreanDate(entry.created_at);

      var message = document.createElement("p");
      message.className = "guestbook-item__message";
      message.textContent = entry.message || "";

      meta.appendChild(name);
      meta.appendChild(date);
      body.appendChild(meta);
      body.appendChild(message);
      li.appendChild(avatar);
      li.appendChild(body);
      return li;
    }

    function render(items, newId) {
      list.innerHTML = "";
      items.forEach(function (entry) {
        list.appendChild(makeItem(entry, entry.id === newId));
      });
      setText(count, String(items.length));
      if (empty) empty.hidden = items.length > 0;
      if (retry) retry.hidden = true;
    }

    function setLoading(isLoading) {
      if (!submit) return;
      submit.disabled = isLoading;
      var label = submit.querySelector("span");
      if (label) label.textContent = isLoading ? "남기는 중..." : "축하 남기기";
    }

    function load() {
      if (empty) {
        empty.hidden = false;
        var emptyText = empty.querySelector("span");
        if (emptyText) emptyText.textContent = "불러오는 중이에요...";
      }
      if (retry) retry.hidden = true;

      if (!remote) {
        entries = readLocal();
        if (empty) {
          var text = empty.querySelector("span");
          if (text) text.textContent = "첫 번째 축하를 남겨주세요.";
        }
        render(entries);
        return;
      }

      fetchRemote()
        .then(function (items) {
          entries = Array.isArray(items) ? items : [];
          if (empty) {
            var text = empty.querySelector("span");
            if (text) text.textContent = "첫 번째 축하를 남겨주세요.";
          }
          render(entries);
        })
        .catch(function (error) {
          console.error("[invitation] guestbook load failed:", error);
          if (empty) {
            var text = empty.querySelector("span");
            if (text) text.textContent = "방명록을 불러오지 못했어요.";
          }
          if (retry) retry.hidden = false;
          if (messageBox) messageBox.textContent = "방명록 서버 연결을 확인해 주세요.";
        });
    }

    function validate() {
      var name = nameInput.value.trim();
      var message = messageInput.value.trim();

      nameInput.classList.remove("is-invalid");
      messageInput.classList.remove("is-invalid");
      if (messageBox) messageBox.textContent = "";

      if (!name) {
        nameInput.classList.add("is-invalid");
        nameInput.focus();
        if (messageBox) messageBox.textContent = "성함을 적어주세요.";
        return null;
      }
      if (!message) {
        messageInput.classList.add("is-invalid");
        messageInput.focus();
        if (messageBox) messageBox.textContent = "축하 메시지를 남겨주세요.";
        return null;
      }
      if (name.length > maxName || message.length > maxMessage) {
        if (messageBox) messageBox.textContent = "글자 수를 확인해 주세요.";
        return null;
      }
      return { name: name, message: message };
    }

    function rateLimited() {
      try {
        var last = Number(window.localStorage.getItem(rateKey) || 0);
        var remain = Math.ceil((rateSeconds * 1000 - (Date.now() - last)) / 1000);
        if (last && remain > 0) {
          if (messageBox) messageBox.textContent = "잠시 후 다시 남겨주세요. (" + remain + "초)";
          return true;
        }
      } catch (error) {
        /* ignore */
      }
      return false;
    }

    function markPosted() {
      try {
        window.localStorage.setItem(rateKey, String(Date.now()));
      } catch (error) {
        /* ignore */
      }
    }

    function postRemote(payload) {
      var url = baseUrl + "/rest/v1/" + encodeURIComponent(table);
      return fetch(url, {
        method: "POST",
        headers: headers({
          "Content-Type": "application/json",
          Prefer: "return=representation"
        }),
        body: JSON.stringify(payload)
      }).then(function (response) {
        if (!response.ok) {
          return response.text().then(function (text) {
            throw new Error("guestbook POST " + response.status + ": " + text);
          });
        }
        return response.json();
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var honeypot = form.querySelector('input[name="website"]');
      if (honeypot && honeypot.value) return;

      var payload = validate();
      if (!payload || rateLimited()) return;

      setLoading(true);
      if (messageBox) messageBox.textContent = "";

      if (!remote) {
        window.setTimeout(function () {
          var entry = {
            id: "local-" + Date.now(),
            name: payload.name,
            message: payload.message,
            created_at: new Date().toISOString()
          };
          entries.unshift(entry);
          writeLocal(entries);
          render(entries, entry.id);
          form.reset();
          updateCounter();
          markPosted();
          setLoading(false);
          if (messageBox) messageBox.textContent = "";
          toast("축하의 마음을 남겼어요. 감사합니다!");
        }, 320);
        return;
      }

      postRemote(payload)
        .then(function (result) {
          var entry = Array.isArray(result) ? result[0] : result;
          if (entry) entries.unshift(entry);
          render(entries, entry && entry.id);
          form.reset();
          updateCounter();
          markPosted();
          toast("축하의 마음을 남겼어요. 감사합니다!");
        })
        .catch(function (error) {
          console.error("[invitation] guestbook post failed:", error);
          if (messageBox) {
            messageBox.textContent = "남기지 못했어요. 잠시 후 다시 시도해 주세요.";
          }
        })
        .finally(function () {
          setLoading(false);
        });
    });

    nameInput.addEventListener("input", function () {
      nameInput.classList.remove("is-invalid");
    });
    messageInput.addEventListener("input", function () {
      messageInput.classList.remove("is-invalid");
    });

    if (retry) retry.addEventListener("click", load);

    load();
  });

  /* ---------- accounts ---------- */

  safe("accounts", function () {
    var section = $("#accounts");
    if (!get("accounts.enabled", true)) {
      if (section) section.hidden = true;
      return;
    }

    var toggle = $("#accountsToggle");
    var panel = $("#accountsPanel");
    if (toggle && panel) {
      toggle.addEventListener("click", function () {
        var expanded = toggle.getAttribute("aria-expanded") === "true";
        var mobile = window.innerWidth <= 720;
        var padOpen = mobile ? "0 18px 20px" : "0 22px 24px";
        var padClosed = mobile ? "0 18px" : "0 22px";
        toggle.setAttribute("aria-expanded", expanded ? "false" : "true");
        if (!expanded) {
          panel.style.transition = "max-height 0.8s var(--ease), opacity 0.8s var(--ease), padding 0.8s var(--ease), border-top-color 0.8s var(--ease)";
          panel.style.maxHeight = "0px";
          panel.style.opacity = "0";
          panel.style.padding = padClosed;
          panel.style.borderTopColor = "transparent";
          window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
              panel.style.maxHeight = panel.scrollHeight + "px";
              panel.style.opacity = "1";
              panel.style.padding = padOpen;
              panel.style.borderTopColor = "var(--line)";
            });
          });
        } else {
          panel.style.transition = "max-height 0.8s var(--ease), opacity 0.8s var(--ease), padding 0.8s var(--ease), border-top-color 0.8s var(--ease)";
          panel.style.maxHeight = panel.scrollHeight + "px";
          panel.style.opacity = "1";
          window.requestAnimationFrame(function () {
            panel.style.maxHeight = "0px";
            panel.style.opacity = "0";
            panel.style.padding = padClosed;
            panel.style.borderTopColor = "transparent";
          });
        }
        panel.classList.toggle("is-open", !expanded);
      });
    }

    var notice = $("#accountsNotice");
    if (notice && get("accounts.showSampleNotice", false)) {
      notice.textContent = get("accounts.sampleNotice", "");
      notice.hidden = false;
    }

    function copyButton(person) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "copy-btn";
      button.setAttribute(
        "aria-label",
        (person.name || "") + " " + (person.bank || "") + " 계좌번호 복사"
      );

      var icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("class", "icon");
      icon.setAttribute("aria-hidden", "true");
      var use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", "#i-copy");
      icon.appendChild(use);

      var label = document.createElement("span");
      label.textContent = "복사";

      button.appendChild(icon);
      button.appendChild(label);

      button.addEventListener("click", function () {
        copyText(person.number || "").then(function (ok) {
          if (!ok) {
            toast("계좌번호 복사에 실패했어요.");
            return;
          }
          button.classList.add("is-copied");
          label.textContent = "복사됨";
          toast("계좌번호를 복사했어요.");
          window.setTimeout(function () {
            button.classList.remove("is-copied");
            label.textContent = "복사";
          }, 1600);
        });
      });

      return button;
    }

    function renderSide(selector, people) {
      var holder = $(selector);
      if (!holder) return;
      holder.innerHTML = "";
      if (!Array.isArray(people)) return;

      people.forEach(function (person) {
        var li = document.createElement("li");

        var info = document.createElement("div");
        info.className = "account-info";

        var who = document.createElement("div");
        who.className = "account-person";

        var role = document.createElement("span");
        role.className = "account-role";
        role.textContent = person.role || "";

        var name = document.createElement("span");
        name.className = "account-name";
        name.textContent = person.name || "";

        var bank = document.createElement("span");
        bank.className = "account-bank";
        bank.textContent = person.bank || "";

        var number = document.createElement("span");
        number.className = "account-number";
        number.textContent = person.number || "";

        who.appendChild(role);
        who.appendChild(name);
        info.appendChild(who);
        info.appendChild(bank);
        info.appendChild(number);

        li.appendChild(info);
        li.appendChild(copyButton(person));
        holder.appendChild(li);
      });
    }

    renderSide("#groomAccounts", get("accounts.groom", []));
    renderSide("#brideAccounts", get("accounts.bride", []));
  });

  /* ---------- share ---------- */

  safe("share", function () {
    var url = publicUrl();
    var title = get("site.title", "결혼식에 초대합니다");
    var description = get("site.description", "");
    var text = get("share.message", title);
    var sms = $("#shareSms");
    var smsBody = get("share.smsMessage", text) + "\n" + url;

    if (sms) {
      sms.href =
        (isIOS() ? "sms:&body=" : "sms:?body=") + encodeURIComponent(smsBody);
    }

    function loadKakao() {
      if (window.Kakao && window.Kakao.isInitialized && window.Kakao.isInitialized()) {
        return Promise.resolve(window.Kakao);
      }
      if (window.Kakao) return Promise.resolve(window.Kakao);

      return new Promise(function (resolve, reject) {
        var existing = document.querySelector('script[data-kakao-sdk="true"]');
        if (existing) {
          existing.addEventListener("load", function () { resolve(window.Kakao); });
          existing.addEventListener("error", reject);
          return;
        }
        var script = document.createElement("script");
        script.src = "https://t1.kakao.com/sdk/js/kakao.min.js";
        script.async = true;
        script.dataset.kakaoSdk = "true";
        script.onload = function () { resolve(window.Kakao); };
        script.onerror = function () { reject(new Error("Kakao SDK failed to load")); };
        document.head.appendChild(script);
      });
    }

    var kakaoButton = $("#shareKakao");
    if (kakaoButton) {
      kakaoButton.setAttribute(
        "aria-label",
        get("kakao.buttonTitle", "카카오톡으로 공유하기")
      );
      kakaoButton.addEventListener("click", function () {
        var key = String(get("kakao.jsKey", "") || "").trim();

        if (!key) {
          fallbackShare();
          return;
        }

        loadKakao()
          .then(function (Kakao) {
            if (!Kakao) throw new Error("Kakao SDK unavailable");
            if (!Kakao.isInitialized()) Kakao.init(key);
            Kakao.Share.sendDefault({
              objectType: "feed",
              content: {
                title: title,
                description: description,
                imageUrl: absoluteUrl(get("site.ogImage", "assets/img/og-cover.png")),
                link: {
                  mobileWebUrl: url,
                  webUrl: url
                }
              },
              buttons: [
                {
                  title: "초대장 보기",
                  link: {
                    mobileWebUrl: url,
                    webUrl: url
                  }
                }
              ]
            });
          })
          .catch(function (error) {
            console.warn("[invitation] Kakao share failed:", error);
            fallbackShare();
          });
      });
    }

    function fallbackShare() {
      if (navigator.share) {
        navigator
          .share({ title: title, text: text, url: url })
          .catch(function (error) {
            if (error && error.name === "AbortError") return;
            copyFallback();
          });
        return;
      }
      copyFallback();
    }

    function copyFallback() {
      copyText(text + "\n" + url).then(function (ok) {
        toast(
          ok
            ? "링크를 복사했어요. 카카오톡에 붙여넣어 주세요."
            : "공유 링크를 복사하지 못했어요."
        );
      });
    }

    var copy = $("#shareCopy");
    if (copy) {
      copy.addEventListener("click", function () {
        copyText(url).then(function (ok) {
          toast(ok ? "초대장 링크를 복사했어요." : "링크 복사에 실패했어요.");
        });
      });
    }
  });

  /* ---------- scroll reveal ---------- */

  safe("reveal", function () {
    var items = $$(".reveal");
    if (!items.length) return;

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      items.forEach(function (item) { item.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.04 }
    );

    items.forEach(function (item) { observer.observe(item); });
  });
})();
