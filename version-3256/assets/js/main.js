(function () {
  var menuButton = document.querySelector('[data-menu-toggle]');
  var mobilePanel = document.querySelector('[data-mobile-panel]');

  if (menuButton && mobilePanel) {
    menuButton.addEventListener('click', function () {
      mobilePanel.classList.toggle('open');
    });
  }

  function initHero() {
    var hero = document.querySelector('[data-hero]');
    if (!hero) {
      return;
    }

    var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
    var prev = hero.querySelector('[data-hero-prev]');
    var next = hero.querySelector('[data-hero-next]');
    var current = 0;
    var timer = null;

    function show(index) {
      if (!slides.length) {
        return;
      }

      current = (index + slides.length) % slides.length;

      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('active', slideIndex === current);
      });

      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('active', dotIndex === current);
      });
    }

    function restart() {
      if (timer) {
        window.clearInterval(timer);
      }

      timer = window.setInterval(function () {
        show(current + 1);
      }, 5200);
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(Number(dot.getAttribute('data-hero-dot')) || 0);
        restart();
      });
    });

    if (prev) {
      prev.addEventListener('click', function () {
        show(current - 1);
        restart();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        show(current + 1);
        restart();
      });
    }

    show(0);
    restart();
  }

  function normalize(value) {
    return String(value || '').toLowerCase().trim();
  }

  function getParam(name) {
    var params = new URLSearchParams(window.location.search);
    return params.get(name) || '';
  }

  function initFilters() {
    var form = document.querySelector('[data-listing-filter]');
    var grid = document.querySelector('[data-listing-grid]');
    if (!form || !grid) {
      return;
    }

    var query = form.querySelector('[data-filter-query]');
    var empty = document.querySelector('[data-empty-state]');
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.movie-card'));
    var initialQuery = getParam('q');

    if (query && initialQuery) {
      query.value = initialQuery;
    }

    function apply() {
      var keyword = normalize(query ? query.value : '');
      var type = normalize((form.querySelector('[data-filter-select="type"]') || {}).value);
      var region = normalize((form.querySelector('[data-filter-select="region"]') || {}).value);
      var year = normalize((form.querySelector('[data-filter-select="year"]') || {}).value);
      var visible = 0;

      cards.forEach(function (card) {
        var meta = normalize(card.getAttribute('data-meta'));
        var cardType = normalize(card.getAttribute('data-type'));
        var cardRegion = normalize(card.getAttribute('data-region'));
        var cardYear = normalize(card.getAttribute('data-year'));
        var match = true;

        if (keyword && meta.indexOf(keyword) === -1) {
          match = false;
        }

        if (type && cardType !== type) {
          match = false;
        }

        if (region && cardRegion !== region) {
          match = false;
        }

        if (year && cardYear !== year) {
          match = false;
        }

        card.hidden = !match;
        if (match) {
          visible += 1;
        }
      });

      if (empty) {
        empty.hidden = visible !== 0;
      }
    }

    form.addEventListener('input', apply);
    form.addEventListener('change', apply);
    apply();
  }

  function initPlayers() {
    var boxes = Array.prototype.slice.call(document.querySelectorAll('[data-player]'));

    boxes.forEach(function (box) {
      var video = box.querySelector('video');
      var button = box.querySelector('[data-play-button]');
      var stream = box.getAttribute('data-stream');
      var ready = false;
      var hls = null;

      function bind() {
        if (!video || !stream || ready) {
          return;
        }

        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = stream;
        } else if (window.Hls && window.Hls.isSupported()) {
          hls = new window.Hls({ enableWorker: true });
          hls.loadSource(stream);
          hls.attachMedia(video);
        } else {
          video.src = stream;
        }

        ready = true;
      }

      function play() {
        bind();

        if (button) {
          button.hidden = true;
        }

        if (video) {
          var promise = video.play();
          if (promise && typeof promise.catch === 'function') {
            promise.catch(function () {
              if (button) {
                button.hidden = false;
              }
            });
          }
        }
      }

      if (button) {
        button.addEventListener('click', play);
      }

      if (video) {
        video.addEventListener('click', function () {
          if (video.paused) {
            play();
          }
        });

        video.addEventListener('play', function () {
          if (button) {
            button.hidden = true;
          }
        });

        video.addEventListener('pause', function () {
          if (button && video.currentTime === 0) {
            button.hidden = false;
          }
        });
      }

      window.addEventListener('pagehide', function () {
        if (hls) {
          hls.destroy();
          hls = null;
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHero();
    initFilters();
    initPlayers();
  });
})();
