(function () {
  function ready(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  }

  function normalize(value) {
    return String(value || '').toLowerCase().trim();
  }

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initMobileMenu() {
    var button = document.querySelector('[data-mobile-menu-button]');
    var menu = document.querySelector('[data-mobile-menu]');
    if (!button || !menu) {
      return;
    }
    button.addEventListener('click', function () {
      var open = menu.classList.toggle('hidden') === false;
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      button.textContent = open ? '×' : '☰';
    });
  }

  function initHero() {
    var root = document.querySelector('[data-hero]');
    if (!root) {
      return;
    }
    var slides = Array.prototype.slice.call(root.querySelectorAll('[data-hero-slide]'));
    var bullets = Array.prototype.slice.call(root.querySelectorAll('[data-hero-bullet]'));
    var prev = root.querySelector('[data-hero-prev]');
    var next = root.querySelector('[data-hero-next]');
    var current = 0;
    var timer = null;

    function show(index) {
      if (!slides.length) {
        return;
      }
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === current);
      });
      bullets.forEach(function (bullet, bulletIndex) {
        bullet.classList.toggle('is-active', bulletIndex === current);
      });
    }

    function restart() {
      if (timer) {
        window.clearInterval(timer);
      }
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5000);
    }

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
    bullets.forEach(function (bullet) {
      bullet.addEventListener('click', function () {
        show(Number(bullet.getAttribute('data-hero-bullet')) || 0);
        restart();
      });
    });
    show(0);
    restart();
  }

  function initStaticFilters() {
    var controls = document.querySelector('[data-filter-controls]');
    var grid = document.querySelector('[data-filter-grid]');
    if (!controls || !grid) {
      return;
    }
    var input = controls.querySelector('[data-filter-input]');
    var region = controls.querySelector('[data-filter-region]');
    var type = controls.querySelector('[data-filter-type]');
    var year = controls.querySelector('[data-filter-year]');
    var count = controls.querySelector('[data-filter-count]');
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.movie-card'));
    var empty = document.createElement('div');
    empty.className = 'filter-empty';
    empty.textContent = '没有找到匹配影片';

    function apply() {
      var keyword = normalize(input && input.value);
      var regionValue = normalize(region && region.value);
      var typeValue = normalize(type && type.value);
      var yearValue = normalize(year && year.value);
      var visible = 0;
      cards.forEach(function (card) {
        var haystack = normalize([
          card.dataset.title,
          card.dataset.region,
          card.dataset.type,
          card.dataset.year,
          card.dataset.genre,
          card.dataset.tags
        ].join(' '));
        var ok = true;
        if (keyword && haystack.indexOf(keyword) === -1) {
          ok = false;
        }
        if (regionValue && normalize(card.dataset.mainRegion) !== regionValue) {
          ok = false;
        }
        if (typeValue && normalize(card.dataset.typeGroup) !== typeValue) {
          ok = false;
        }
        if (yearValue && normalize(card.dataset.year).indexOf(yearValue) === -1) {
          ok = false;
        }
        card.classList.toggle('is-hidden', !ok);
        if (ok) {
          visible += 1;
        }
      });
      if (count) {
        count.textContent = '当前显示 ' + visible + ' 部作品';
      }
      if (!visible) {
        if (!empty.parentNode) {
          grid.querySelector('.grid').appendChild(empty);
        }
      } else if (empty.parentNode) {
        empty.parentNode.removeChild(empty);
      }
    }

    [input, region, type, year].forEach(function (element) {
      if (element) {
        element.addEventListener('input', apply);
        element.addEventListener('change', apply);
      }
    });
    apply();
  }

  function renderSearchCard(movie) {
    var tags = Array.isArray(movie.tags) ? movie.tags.join(' ') : '';
    return '' +
      '<a href="' + escapeHtml(movie.href) + '" class="movie-card group block bg-slate-800/40 rounded-xl overflow-hidden border border-slate-700/50 hover:border-teal-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-teal-500/10 hover:-translate-y-1" data-title="' + escapeHtml(movie.title) + '" data-region="' + escapeHtml(movie.region) + '" data-main-region="' + escapeHtml(movie.mainRegion) + '" data-type="' + escapeHtml(movie.type) + '" data-type-group="' + escapeHtml(movie.typeGroup) + '" data-year="' + escapeHtml(movie.year) + '" data-genre="' + escapeHtml(movie.genre) + '" data-tags="' + escapeHtml(tags) + '">' +
        '<div class="relative aspect-[2/3] overflow-hidden bg-slate-900">' +
          '<img src="' + escapeHtml(movie.cover) + '" alt="' + escapeHtml(movie.title) + '" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy">' +
          '<div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>' +
          '<div class="absolute top-3 right-3 bg-black/70 backdrop-blur-sm px-2 py-1 rounded-full"><span class="text-xs font-semibold text-teal-400">' + escapeHtml(movie.year) + '</span></div>' +
          '<div class="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300"><p class="text-sm text-slate-300 line-clamp-2">' + escapeHtml(movie.oneLine) + '</p></div>' +
        '</div>' +
        '<div class="p-4 space-y-3">' +
          '<h3 class="text-base font-semibold text-slate-100 line-clamp-1 group-hover:text-teal-400 transition-colors">' + escapeHtml(movie.title) + '</h3>' +
          '<div class="flex items-center justify-between text-xs text-slate-400"><div class="flex items-center space-x-3"><span>' + escapeHtml(movie.region) + '</span><span class="px-2 py-0.5 bg-slate-700/50 rounded text-teal-400">' + escapeHtml(movie.type) + '</span></div></div>' +
        '</div>' +
      '</a>';
  }

  function initSearchPage() {
    var root = document.querySelector('[data-search-page]');
    var results = document.querySelector('[data-search-results]');
    if (!root || !results || !window.moviesData) {
      return;
    }
    var input = root.querySelector('[data-search-input]');
    var region = root.querySelector('[data-search-region]');
    var type = root.querySelector('[data-search-type]');
    var year = root.querySelector('[data-search-year]');
    var count = root.querySelector('[data-search-count]');
    var params = new URLSearchParams(window.location.search);
    var initial = params.get('q') || '';
    if (initial && input) {
      input.value = initial;
    }

    function apply() {
      var keyword = normalize(input && input.value);
      var regionValue = normalize(region && region.value);
      var typeValue = normalize(type && type.value);
      var yearValue = normalize(year && year.value);
      var matched = window.moviesData.filter(function (movie) {
        var haystack = normalize([
          movie.title,
          movie.region,
          movie.type,
          movie.year,
          movie.genre,
          Array.isArray(movie.tags) ? movie.tags.join(' ') : '',
          movie.oneLine
        ].join(' '));
        if (keyword && haystack.indexOf(keyword) === -1) {
          return false;
        }
        if (regionValue && normalize(movie.mainRegion) !== regionValue) {
          return false;
        }
        if (typeValue && normalize(movie.typeGroup) !== typeValue) {
          return false;
        }
        if (yearValue && normalize(movie.year).indexOf(yearValue) === -1) {
          return false;
        }
        return true;
      });
      if (count) {
        count.textContent = '找到 ' + matched.length + ' 部作品';
      }
      var shown = matched.slice(0, 120);
      results.innerHTML = shown.map(renderSearchCard).join('');
      if (!shown.length) {
        results.innerHTML = '<div class="filter-empty">没有找到匹配影片</div>';
      }
    }

    [input, region, type, year].forEach(function (element) {
      if (element) {
        element.addEventListener('input', apply);
        element.addEventListener('change', apply);
      }
    });
    apply();
  }

  function initPlayers() {
    var players = Array.prototype.slice.call(document.querySelectorAll('[data-player]'));
    players.forEach(function (player) {
      var video = player.querySelector('video');
      var overlay = player.querySelector('[data-player-toggle]');
      var source = player.getAttribute('data-source');
      if (!video || !overlay || !source) {
        return;
      }

      function prepare() {
        if (video.dataset.ready === '1') {
          return;
        }
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = source;
        } else if (window.Hls && window.Hls.isSupported()) {
          var hls = new window.Hls();
          hls.loadSource(source);
          hls.attachMedia(video);
          player.hlsInstance = hls;
        } else {
          video.src = source;
        }
        video.dataset.ready = '1';
        video.setAttribute('controls', 'controls');
      }

      function start() {
        prepare();
        overlay.classList.add('is-hidden');
        var result = video.play();
        if (result && typeof result.catch === 'function') {
          result.catch(function () {
            overlay.classList.remove('is-hidden');
          });
        }
      }

      overlay.addEventListener('click', start);
      video.addEventListener('click', function () {
        if (video.paused) {
          start();
        }
      });
    });
  }

  ready(function () {
    initMobileMenu();
    initHero();
    initStaticFilters();
    initSearchPage();
    initPlayers();
  });
}());
