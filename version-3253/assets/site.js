(function () {
  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  ready(function () {
    var menuButton = document.querySelector(".mobile-menu-toggle");
    var mobileNav = document.querySelector(".mobile-nav");

    if (menuButton && mobileNav) {
      menuButton.addEventListener("click", function () {
        var open = mobileNav.classList.toggle("open");
        menuButton.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    var hero = document.querySelector("[data-hero-slider]");

    if (hero) {
      var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-slide"));
      var dots = Array.prototype.slice.call(hero.querySelectorAll(".hero-dot"));
      var index = 0;
      var timer = null;

      function setHero(next) {
        index = (next + slides.length) % slides.length;
        slides.forEach(function (slide, i) {
          slide.classList.toggle("active", i === index);
        });
        dots.forEach(function (dot, i) {
          dot.classList.toggle("active", i === index);
        });
      }

      function startHero() {
        if (timer || slides.length <= 1) {
          return;
        }
        timer = window.setInterval(function () {
          setHero(index + 1);
        }, 5600);
      }

      dots.forEach(function (dot, i) {
        dot.addEventListener("click", function () {
          setHero(i);
          if (timer) {
            window.clearInterval(timer);
            timer = null;
            startHero();
          }
        });
      });

      startHero();
    }

    var panels = Array.prototype.slice.call(document.querySelectorAll("[data-filter-panel]"));

    panels.forEach(function (panel) {
      var section = panel.parentElement;
      var list = section ? section.querySelector("[data-filter-list]") : null;
      var cards = list ? Array.prototype.slice.call(list.querySelectorAll(".movie-card")) : [];
      var empty = section ? section.querySelector("[data-empty-state]") : null;
      var search = panel.querySelector("[data-filter-search]");
      var year = panel.querySelector("[data-filter-year]");
      var region = panel.querySelector("[data-filter-region]");
      var type = panel.querySelector("[data-filter-type]");
      var params = new URLSearchParams(window.location.search);
      var incoming = params.get("q");

      if (incoming && search) {
        search.value = incoming;
      }

      function normalize(value) {
        return String(value || "").trim().toLowerCase();
      }

      function apply() {
        var q = normalize(search && search.value);
        var y = normalize(year && year.value);
        var r = normalize(region && region.value);
        var t = normalize(type && type.value);
        var visible = 0;

        cards.forEach(function (card) {
          var text = normalize(card.textContent);
          var cardYear = normalize(card.getAttribute("data-year"));
          var cardRegion = normalize(card.getAttribute("data-region"));
          var cardType = normalize(card.getAttribute("data-type"));
          var cardGenre = normalize(card.getAttribute("data-genre"));
          var ok = true;

          if (q && text.indexOf(q) === -1) {
            ok = false;
          }

          if (y && cardYear !== y) {
            ok = false;
          }

          if (r && cardRegion !== r) {
            ok = false;
          }

          if (t && cardType.indexOf(t) === -1 && cardGenre.indexOf(t) === -1) {
            ok = false;
          }

          card.classList.toggle("is-hidden", !ok);

          if (ok) {
            visible += 1;
          }
        });

        if (empty) {
          empty.classList.toggle("show", visible === 0);
        }
      }

      [search, year, region, type].forEach(function (control) {
        if (control) {
          control.addEventListener("input", apply);
          control.addEventListener("change", apply);
        }
      });

      apply();
    });

    var video = document.querySelector("video[data-stream]");
    var start = document.querySelector(".player-start");
    var initialized = false;
    var hlsInstance = null;

    function launchPlayer() {
      if (!video) {
        return;
      }

      var stream = video.getAttribute("data-stream");

      if (!stream) {
        return;
      }

      if (!initialized) {
        initialized = true;

        if (window.Hls && window.Hls.isSupported()) {
          hlsInstance = new window.Hls({
            lowLatencyMode: true,
            backBufferLength: 90
          });
          hlsInstance.loadSource(stream);
          hlsInstance.attachMedia(video);
        } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = stream;
        } else {
          video.src = stream;
        }
      }

      if (start) {
        start.classList.add("hide");
      }

      var playPromise = video.play();

      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {});
      }
    }

    if (start && video) {
      start.addEventListener("click", launchPlayer);
    }

    if (video) {
      video.addEventListener("click", function () {
        if (!initialized) {
          launchPlayer();
          return;
        }

        if (video.paused) {
          video.play().catch(function () {});
        }
      });
    }

    window.addEventListener("pagehide", function () {
      if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
      }
    });
  });
})();
