(function () {
    var menuButton = document.querySelector('.menu-toggle');
    var mobilePanel = document.querySelector('.mobile-panel');

    if (menuButton && mobilePanel) {
        menuButton.addEventListener('click', function () {
            mobilePanel.classList.toggle('open');
        });
    }

    document.querySelectorAll('.site-search-form').forEach(function (form) {
        form.addEventListener('submit', function (event) {
            var input = form.querySelector('input[name="q"]');
            var query = input ? input.value.trim() : '';
            if (!query) {
                event.preventDefault();
                window.location.href = 'search.html';
            }
        });
    });

    function setupHero() {
        var root = document.querySelector('[data-hero]');
        if (!root) {
            return;
        }

        var slides = Array.prototype.slice.call(root.querySelectorAll('.hero-slide'));
        var dots = Array.prototype.slice.call(root.querySelectorAll('.hero-dot'));
        var prev = root.querySelector('.hero-prev');
        var next = root.querySelector('.hero-next');
        var index = 0;
        var timer = null;

        function show(nextIndex) {
            if (!slides.length) {
                return;
            }

            index = (nextIndex + slides.length) % slides.length;
            slides.forEach(function (slide, itemIndex) {
                slide.classList.toggle('active', itemIndex === index);
            });
            dots.forEach(function (dot, itemIndex) {
                dot.classList.toggle('active', itemIndex === index);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5600);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        if (prev) {
            prev.addEventListener('click', function () {
                show(index - 1);
                start();
            });
        }

        if (next) {
            next.addEventListener('click', function () {
                show(index + 1);
                start();
            });
        }

        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                show(parseInt(dot.getAttribute('data-slide'), 10) || 0);
                start();
            });
        });

        root.addEventListener('mouseenter', stop);
        root.addEventListener('mouseleave', start);
        show(0);
        start();
    }

    function setupFilters() {
        document.querySelectorAll('[data-card-filter]').forEach(function (root) {
            var input = root.querySelector('[data-filter-input]');
            var chips = Array.prototype.slice.call(root.querySelectorAll('[data-filter-key]'));
            var cards = Array.prototype.slice.call(root.querySelectorAll('.movie-card'));
            var activeKey = '';
            var params = new URLSearchParams(window.location.search);
            var queryValue = params.get('q') || '';

            if (input && queryValue) {
                input.value = queryValue;
            }

            function apply() {
                var value = input ? input.value.trim().toLowerCase() : '';
                cards.forEach(function (card) {
                    var searchable = (card.getAttribute('data-search') || '').toLowerCase();
                    var filterable = card.getAttribute('data-filter') || '';
                    var textMatch = !value || searchable.indexOf(value) !== -1;
                    var keyMatch = !activeKey || filterable.indexOf(activeKey) !== -1;
                    card.classList.toggle('is-hidden', !(textMatch && keyMatch));
                });
            }

            if (input) {
                input.addEventListener('input', apply);
            }

            chips.forEach(function (chip) {
                chip.addEventListener('click', function () {
                    chips.forEach(function (item) {
                        item.classList.remove('active');
                    });
                    chip.classList.add('active');
                    activeKey = chip.getAttribute('data-filter-key') || '';
                    apply();
                });
            });

            apply();
        });
    }

    function setupPlayer() {
        var player = document.querySelector('[data-player]');
        if (!player) {
            return;
        }

        var video = player.querySelector('video');
        var cover = player.querySelector('.player-cover');
        var mediaUrl = player.getAttribute('data-play') || '';
        var loaded = false;
        var hlsInstance = null;

        function loadMedia() {
            if (!video || !mediaUrl || loaded) {
                return;
            }

            loaded = true;

            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = mediaUrl;
            } else if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hlsInstance.loadSource(mediaUrl);
                hlsInstance.attachMedia(video);
            } else {
                video.src = mediaUrl;
            }
        }

        function playMedia() {
            loadMedia();
            player.classList.add('playing');
            var promise = video.play();
            if (promise && typeof promise.catch === 'function') {
                promise.catch(function () {});
            }
        }

        if (cover) {
            cover.addEventListener('click', playMedia);
        }

        if (video) {
            video.addEventListener('click', function () {
                if (!loaded || video.paused) {
                    playMedia();
                }
            });
            video.addEventListener('play', function () {
                player.classList.add('playing');
            });
            video.addEventListener('pause', function () {
                if (!video.currentTime) {
                    player.classList.remove('playing');
                }
            });
        }

        window.addEventListener('pagehide', function () {
            if (hlsInstance && typeof hlsInstance.destroy === 'function') {
                hlsInstance.destroy();
            }
        });
    }

    setupHero();
    setupFilters();
    setupPlayer();
})();
