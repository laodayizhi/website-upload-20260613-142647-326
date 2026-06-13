(function () {
  var mobileToggle = document.querySelector('.mobile-toggle');
  var mobilePanel = document.querySelector('.mobile-panel');
  if (mobileToggle && mobilePanel) {
    mobileToggle.addEventListener('click', function () {
      var open = mobilePanel.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  document.querySelectorAll('.hero-slider').forEach(function (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(slider.querySelectorAll('.hero-dot'));
    var prev = slider.querySelector('.hero-arrow.prev');
    var next = slider.querySelector('.hero-arrow.next');
    var index = slides.findIndex(function (slide) { return slide.classList.contains('active'); });
    if (index < 0) index = 0;

    function show(nextIndex) {
      if (!slides.length) return;
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('active', i === index);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === index);
      });
    }

    if (prev) prev.addEventListener('click', function () { show(index - 1); });
    if (next) next.addEventListener('click', function () { show(index + 1); });
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { show(i); });
    });
    if (slides.length > 1) {
      setInterval(function () { show(index + 1); }, 5000);
    }
  });

  document.querySelectorAll('.player-overlay').forEach(function (overlay) {
    overlay.addEventListener('click', function () {
      var video = document.getElementById(overlay.getAttribute('data-target'));
      var src = overlay.getAttribute('data-stream');
      if (!video || !src) return;
      overlay.classList.add('is-hidden');
      video.setAttribute('controls', 'controls');

      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        if (!video.src) video.src = src;
        video.play().catch(function () {});
        return;
      }

      if (window.Hls && window.Hls.isSupported()) {
        if (!video.hlsInstance) {
          var hls = new window.Hls({ maxBufferLength: 30 });
          video.hlsInstance = hls;
          hls.loadSource(src);
          hls.attachMedia(video);
          hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
            video.play().catch(function () {});
          });
        } else {
          video.play().catch(function () {});
        }
        return;
      }

      if (!video.src) video.src = src;
      video.play().catch(function () {});
    });
  });

  document.querySelectorAll('.player-wrap video').forEach(function (video) {
    video.addEventListener('click', function () {
      if (video.paused && video.src) {
        video.play().catch(function () {});
      }
    });
  });

  var searchRoot = document.querySelector('[data-search-root]');
  if (searchRoot && window.SEARCH_MOVIES) {
    var queryInput = searchRoot.querySelector('[name="q"]');
    var typeSelect = searchRoot.querySelector('[name="type"]');
    var form = searchRoot.querySelector('form');
    var grid = searchRoot.querySelector('.movie-grid');
    var status = searchRoot.querySelector('.search-status');
    var params = new URLSearchParams(window.location.search);
    var initialQ = params.get('q') || '';
    if (queryInput) queryInput.value = initialQ;

    function card(movie) {
      return '' +
        '<article class="movie-card">' +
          '<a class="poster-frame" href="./' + movie.detail + '">' +
            '<img src="' + movie.cover + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">' +
            '<span class="year-badge">' + escapeHtml(movie.year) + '</span>' +
            '<span class="play-icon">▶</span>' +
          '</a>' +
          '<div class="movie-card-body">' +
            '<div class="card-meta"><a href="./category-' + movie.category_slug + '.html">' + escapeHtml(movie.category_name) + '</a><span>' + escapeHtml(movie.rating) + '</span></div>' +
            '<h3><a href="./' + movie.detail + '">' + escapeHtml(movie.title) + '</a></h3>' +
            '<p>' + escapeHtml(movie.one_line) + '</p>' +
            '<div class="mini-meta">' + escapeHtml(movie.region) + ' · ' + escapeHtml(movie.type) + '</div>' +
          '</div>' +
        '</article>';
    }

    function escapeHtml(value) {
      return String(value).replace(/[&<>"']/g, function (ch) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
      });
    }

    function render() {
      var q = (queryInput ? queryInput.value : '').trim().toLowerCase();
      var type = typeSelect ? typeSelect.value : '';
      var results = window.SEARCH_MOVIES.filter(function (movie) {
        var text = [movie.title, movie.region, movie.type, movie.year, movie.genre, movie.tags, movie.one_line, movie.category_name].join(' ').toLowerCase();
        return (!q || text.indexOf(q) !== -1) && (!type || movie.type === type || movie.category_slug === type);
      }).slice(0, 96);
      grid.innerHTML = results.map(card).join('');
      status.textContent = results.length ? '已为你筛选出匹配片单' : '暂无匹配内容，可更换关键词继续查找';
    }

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        render();
      });
    }
    if (queryInput) queryInput.addEventListener('input', render);
    if (typeSelect) typeSelect.addEventListener('change', render);
    render();
  }
})();
