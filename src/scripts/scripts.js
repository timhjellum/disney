
(function () {
	var items = Array.prototype.slice.call(document.querySelectorAll('#galGrid .gal-item'));
	if (!items.length) return;
	var lightbox = document.getElementById('galLightbox');
	var frameEl = document.getElementById('galLightboxFrame');
	var openLink = document.getElementById('galLightboxOpen');
	var titleEl = document.getElementById('galLightboxTitle');
	var descEl = document.getElementById('galLightboxDesc');
	var counterEl = document.getElementById('galLightboxCounter');
	var closeBtn = document.getElementById('galLightboxClose');
	var prevBtn = document.getElementById('galLightboxPrev');
	var nextBtn = document.getElementById('galLightboxNext');
	var current = 0;
	var lastFocused = null;

	// ----- thumbnails: scale each 1440px-wide wireframe to fit its card -----
	function fitThumb(thumb) {
		var frame = thumb.querySelector('.gal-thumb-frame');
		if (frame) frame.style.transform = 'scale(' + (thumb.clientWidth / 1440) + ')';
	}
	var thumbs = Array.prototype.slice.call(document.querySelectorAll('#galGrid .gal-thumb'));
	if ('ResizeObserver' in window) {
		var ro = new ResizeObserver(function (entries) {
			entries.forEach(function (entry) { fitThumb(entry.target); });
		});
		thumbs.forEach(function (t) { ro.observe(t); });
	} else {
		window.addEventListener('resize', function () { thumbs.forEach(fitThumb); });
	}
	thumbs.forEach(fitThumb);

	// ----- captions: read Project / Section from each wireframe's header -----
	function readMeta(doc) {
		var meta = {};
		var labels = doc.querySelectorAll('.wf-stage span');
		for (var i = 0; i < labels.length; i++) {
			var key = labels[i].textContent.trim();
			if (/^(Project|Section|Version)$/.test(key) && labels[i].nextElementSibling) {
				meta[key] = labels[i].nextElementSibling.textContent.trim();
			}
		}
		if (!meta.Project && doc.title) meta.Project = doc.title.replace(/\s*[—-]\s*Wireframe\s*$/i, '');
		return meta;
	}
	items.forEach(function (el) {
		var frame = el.querySelector('.gal-thumb-frame');
		if (!frame) return;
		frame.addEventListener('load', function () {
			try {
				var meta = readMeta(frame.contentDocument);
				if (meta.Project) el.querySelector('.gal-cap-title').textContent = meta.Project;
				if (meta.Section) el.querySelector('.gal-cap-desc').textContent = meta.Section + (meta.Version ? ' · ' + meta.Version : '');
				if (meta.Project) frame.title = meta.Project + ' wireframe preview';
			} catch (e) { /* cross-origin or not yet ready: keep the static caption */ }
		});
	});

	// ----- lightbox -----
	function render() {
		var el = items[current];
		var title = el.querySelector('.gal-cap-title').textContent;
		var desc = el.querySelector('.gal-cap-desc').textContent;
		var src = el.getAttribute('data-src');
		if (frameEl.getAttribute('src') !== src) frameEl.setAttribute('src', src);
		frameEl.title = title + ' wireframe';
		openLink.href = src;
		titleEl.textContent = title;
		descEl.textContent = desc;
		counterEl.textContent = (current + 1) + ' / ' + items.length;
		prevBtn.disabled = current === 0;
		nextBtn.disabled = current === items.length - 1;
	}
	function open(index) {
		current = index;
		lastFocused = document.activeElement;
		render();
		lightbox.classList.add('is-open');
		lightbox.setAttribute('aria-hidden', 'false');
		document.body.style.overflow = 'hidden';
		closeBtn.focus();
		document.addEventListener('keydown', onKeydown);
	}
	function close() {
		lightbox.classList.remove('is-open');
		lightbox.setAttribute('aria-hidden', 'true');
		document.body.style.overflow = '';
		document.removeEventListener('keydown', onKeydown);
		if (lastFocused) lastFocused.focus();
	}
	function go(delta) {
		var next = current + delta;
		if (next < 0 || next >= items.length) return;
		current = next;
		render();
	}
	function onKeydown(e) {
		if (e.key === 'Escape') close();
		if (e.key === 'ArrowRight') go(1);
		if (e.key === 'ArrowLeft') go(-1);
	}

	items.forEach(function (el, i) {
		el.addEventListener('click', function () { open(i); });
	});
	closeBtn.addEventListener('click', close);
	prevBtn.addEventListener('click', function () { go(-1); });
	nextBtn.addEventListener('click', function () { go(1); });
	lightbox.addEventListener('click', function (e) { if (e.target === lightbox) close(); });
})();
