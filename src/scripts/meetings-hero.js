/* ============================================================
   MEETINGS & EVENTS HERO
   Sun and header card play their entrance on load. The monorail
   crosses on a timer: every 20 seconds it runs left-to-right,
   then right-to-left on the next run, and so on. The crossing
   itself is a CSS transition (see .me-hero .train-layer).
   Ported from Atomic Labs (scripts/disney.js), where the train
   is scrubbed by scroll instead.
   ============================================================ */
(function () {
	var hero = document.querySelector('.me-hero');
	if (!hero) return;

	var train = hero.querySelector('.train-layer');
	var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

	var PERIOD_MS = 20000; // one crossing every 20 seconds
	var FIRST_RUN_MS = 1200; // first crossing shortly after the sun lands
	var OFFSCREEN = 140; // % of the stage width: fully past either edge

	// ---------- entrance ----------
	requestAnimationFrame(function () {
		hero.querySelectorAll('.sun-layer, .header-layer').forEach(function (el) {
			el.classList.add('in-view');
		});
	});

	// ---------- monorail on a timer ----------
	var direction = 1; // 1 = left-to-right, -1 = right-to-left
	var timer = null;

	function schedule(ms) {
		clearTimeout(timer);
		timer = setTimeout(run, ms);
	}

	function run() {
		// skip crossings nobody can see; keep the 20s rhythm
		if (!document.hidden) {
			train.style.transform = 'translateX(' + direction * OFFSCREEN + '%)';
			direction = -direction;
		}
		schedule(PERIOD_MS);
	}

	function start() {
		if (reduceMotion.matches) {
			// no movement: park the monorail in view
			clearTimeout(timer);
			train.style.transform = 'translateX(0)';
			return;
		}
		train.style.transform = '';
		direction = 1;
		schedule(FIRST_RUN_MS);
	}

	if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', start);
	start();
})();
