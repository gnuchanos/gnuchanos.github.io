// Dynamic i18n module for static sites
// Usage:
// import i18n from './i18n.js';
// await i18n.init({ defaultLang: 'en', path: '/languages/' });
// i18n.t('greeting.hello') -> returns translated string

const i18n = (() => {
	let currentLang = null;
	let defaultLang = 'en';
	let languagesPath = 'languages/';
	const cache = {};
	const cacheRaw = {}; // raw JSON text per lang, used for change detection in watch mode
	let _watchTimer = null;
	let _watchInterval = 3000;
	const listeners = new Set();

	function getBrowserLang() {
		const nav = navigator && (navigator.languages && navigator.languages[0]) || navigator.language || navigator.userLanguage;
		if (!nav) return null;
		return nav.split('-')[0];
	}

	function getAppBaseUrl() {
		const baseUrl = new URL(document.baseURI);
		let pathname = baseUrl.pathname;
		if (!pathname.endsWith('/')) {
			const lastSegment = pathname.substring(pathname.lastIndexOf('/') + 1);
			if (!lastSegment.includes('.')) pathname += '/';
			else pathname = pathname.substring(0, pathname.lastIndexOf('/') + 1);
		}
		return new URL(pathname, baseUrl.origin).href;
	}

	function resolveLangFileUrl(lang) {
		// languagesPath may be absolute ('/languages/') or relative ('languages/' or './languages/')
		try {
			let base = languagesPath;
			if (!base.endsWith('/')) base += '/';
			if (base.startsWith('/')) {
				return new URL(`${lang}.json`, new URL(base, document.location.origin)).href;
			}
			return new URL(`${base}${lang}.json`, getAppBaseUrl()).href;
		} catch (e) {
			return `${languagesPath}${lang}.json`;
		}
	}

	async function load(lang) {
		if (!lang) lang = defaultLang;
		if (cache[lang]) return cache[lang];
		try {
			const url = resolveLangFileUrl(lang);
			const res = await fetch(url, { cache: 'no-store' });
			if (!res.ok) throw new Error(`Failed to load ${lang}`);
			const text = await res.text();
			let json = {};
			try { json = JSON.parse(text); } catch (e) { console.warn('i18n: invalid json for', lang); }
			cache[lang] = json;
			cacheRaw[lang] = text;
			return json;
		} catch (err) {
			console.warn('i18n: load error', err);
			cache[lang] = {};
			return cache[lang];
		}
	}

	// Force reload a language (clear cache and re-fetch). Returns the loaded translations.
	async function reload(lang) {
		if (!lang) lang = currentLang || defaultLang;
		cache[lang] = undefined;
		cacheRaw[lang] = undefined;
		return await load(lang);
	}

	async function _checkLangChange(lang) {
		try {
			const url = resolveLangFileUrl(lang);
			const res = await fetch(url, { cache: 'no-store' });
			if (!res.ok) return false;
			const text = await res.text();
			if (cacheRaw[lang] !== text) {
				// update cache and notify
				let json = {};
				try { json = JSON.parse(text); } catch (e) { console.warn('i18n: invalid json on change for', lang); }
				cache[lang] = json;
				cacheRaw[lang] = text;
				return true;
			}
		} catch (e) {}
		return false;
	}

	async function startWatching(options = {}) {
		_stopWatching();
		_watchInterval = Number(options.interval) || _watchInterval;
		const langs = options.langs || null; // null => watch currentLang
		_watchTimer = setInterval(async () => {
			const toCheck = langs || [currentLang || defaultLang];
			let changed = false;
			for (const l of toCheck) {
				if (!l) continue;
				const ok = await _checkLangChange(l);
				if (ok) changed = true;
			}
			if (changed) {
				try { await translatePage(); } catch (_) {}
				try { window.dispatchEvent(new Event('gnuchanos-locale')); } catch (_) {}
			}
		}, _watchInterval);
		return true;
	}

	function _stopWatching() {
		if (_watchTimer) { clearInterval(_watchTimer); _watchTimer = null; }
	}

	function stopWatching() { _stopWatching(); }


	function interpolate(str, vars) {
		if (!vars) return str;
		return str.replace(/{{\s*([\w.]+)\s*}}/g, (m, key) => {
			const parts = key.split('.');
			let v = vars;
			for (const p of parts) {
				if (v == null) return m;
				v = v[p];
			}
			return (v == null) ? m : v;
		});
	}

	function lookup(translations, key) {
		if (!translations) return undefined;
		const parts = key.split('.');
		let v = translations;
		for (const p of parts) {
			v = v == null ? undefined : v[p];
		}
		return v;
	}

	async function t(key, vars) {
		const lang = currentLang || getBrowserLang() || defaultLang;
		const translations = await load(lang);
		const value = lookup(translations, key);
		if (value == null) {
			if (lang !== defaultLang) {
				const def = await load(defaultLang);
				const dv = lookup(def, key);
				if (dv != null) {
					if (typeof dv === 'string') return interpolate(dv, vars);
					return JSON.stringify(dv);
				}
			}
			return key;
		}
		if (typeof value === 'string') return interpolate(value, vars);
		return JSON.stringify(value);
	}

	async function setLang(lang) {
		if (!lang) return;
		currentLang = lang;
		setDocumentLang(currentLang);
		await load(lang);
		listeners.forEach(cb => {
			try { cb(lang); } catch (e) { console.error(e); }
		});
		await translatePage();
		// Dispatch a global locale event for other parts of the app to react to
		try { window.dispatchEvent(new Event('gnuchanos-locale')); } catch (_) {}
		// Call known refresh hooks if present
		try { if (typeof window.__gnuchanosRefreshWinTitles === 'function') window.__gnuchanosRefreshWinTitles(); } catch (_) {}
		try { if (typeof window.__gnuchanosRefreshBooksLocale === 'function') window.__gnuchanosRefreshBooksLocale(); } catch (_) {}
	}

	function setDocumentLang(lang) {
		if (typeof document !== 'undefined' && document.documentElement) {
			document.documentElement.lang = lang || defaultLang;
		}
	}

	function getLang() { return currentLang || defaultLang; }

	function onLangChanged(cb) { listeners.add(cb); return () => listeners.delete(cb); }

	// Find elements and translate them. Attributes supported:
	// data-i18n -> element.textContent
	// data-i18n-html -> element.innerHTML
	// data-i18n-placeholder -> element.placeholder
	// data-i18n-title -> element.title
	async function translatePage(root=document) {
		const nodes = Array.from(root.querySelectorAll('[data-i18n], [data-i18n-html], [data-i18n-placeholder], [data-i18n-title]'));
		await Promise.all(nodes.map(async el => {
			if (el.dataset.i18n != null) {
				const key = el.dataset.i18n;
				const txt = await t(key, parseVars(el.dataset.i18nVars));
				if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.value = txt; else el.textContent = txt;
			}
			if (el.dataset.i18nHtml != null) {
				const key = el.dataset.i18nHtml;
				el.innerHTML = await t(key, parseVars(el.dataset.i18nVars));
			}
			if (el.dataset.i18nPlaceholder != null) {
				const key = el.dataset.i18nPlaceholder;
				el.placeholder = await t(key, parseVars(el.dataset.i18nVars));
			}
			if (el.dataset.i18nTitle != null) {
				const key = el.dataset.i18nTitle;
				el.title = await t(key, parseVars(el.dataset.i18nVars));
			}
		}));
	}

	function parseVars(raw) {
		if (!raw) return undefined;
		try { return JSON.parse(raw); } catch (_) { return undefined; }
	}

	// Synchronous lookup used by legacy code (window.__gnuchanosT)
	function syncT(key, vars) {
		try {
			const lang = currentLang || defaultLang;
			const translations = cache[lang] || {};
			const value = lookup(translations, key);
			if (value == null) {
				// fallback to default lang from cache if available
				if (lang !== defaultLang && cache[defaultLang]) {
					const dv = lookup(cache[defaultLang], key);
					if (dv != null) return typeof dv === 'string' ? interpolate(dv, vars) : String(dv);
				}
				return null;
			}
			if (typeof value === 'string') return interpolate(value, vars);
			return String(value);
		} catch (e) {
			console.error('i18n syncT error', e);
			return null;
		}
	}

	// Map of language code -> display name (native where feasible)
	const languageNames = {
		en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch', it: 'Italiano', pt: 'Português', ru: 'Русский', zh: '中文', ja: '日本語', ko: '한국어', tr: 'Türkçe', ar: 'العربية'
	};

	// Try to build available languages list. Strategy:
	// 1) If opts.list (passed to attachLangSelector) provided, use it.
	// 2) Try to fetch /languages/manifest.json or /languages/list.json if exists.
	// 3) Fall back to probing a common set of codes by attempting to fetch each file.
	async function getAvailableLangs(fallbackList) {
		const manifestUrls = ['list.json', 'manifest.json'];
		for (const name of manifestUrls) {
			try {
				const url = (function() {
					try { return new URL(name, new URL(languagesPath.endsWith('/') ? languagesPath : languagesPath + '/', document.baseURI)).href; } catch (_) { return languagesPath + name; }
				})();
				const res = await fetch(url, { cache: 'no-store' });
				if (res.ok) {
					const json = await res.json();
					if (Array.isArray(json)) return json;
					if (Array.isArray(json.languages)) return json.languages;
				}
			} catch (_) {}
		}

		const probe = fallbackList && fallbackList.length ? fallbackList : Object.keys(languageNames);
		const available = [];
		await Promise.all(probe.map(async code => {
			try {
				const url = resolveLangFileUrl(code);
				const res = await fetch(url, { method: 'HEAD', cache: 'no-store' });
				if (res && (res.ok || res.type === 'opaque')) {
					available.push(code);
					return;
				}
			} catch (e) {
				// ignore and try GET below
			}
			try {
				const url2 = resolveLangFileUrl(code);
				const res2 = await fetch(url2, { cache: 'no-store' });
				if (res2.ok) available.push(code);
			} catch (_) {}
		}));
		return available;
	}

	// Populate a <select> with languages and wire change events.
	// selector: DOM selector string or element. options: { list, showNativeNames }
	async function attachLangSelector(selector, options = {}) {
		if (!selector) return;
		const el = (typeof selector === 'string') ? document.querySelector(selector) : selector;
		if (!el) return;
		const list = options.list || await getAvailableLangs(options.fallback);
		// clear
		el.innerHTML = '';
		list.forEach(code => {
			const opt = document.createElement('option');
			opt.value = code;
			opt.textContent = options.showNativeNames ? (languageNames[code] || code) : (languageNames[code] || code);
			el.appendChild(opt);
		});
		// set current
		const cur = getLang();
		if (cur) el.value = cur;
		// on change
		el.addEventListener('change', async (e) => {
			const val = e.target.value;
			await setLang(val);
			// update aria label if data-i18n-aria is present
			const ariaKey = el.dataset.i18nAria || el.getAttribute('data-i18n-aria');
			if (ariaKey) {
				const label = await t(ariaKey);
				el.setAttribute('aria-label', label);
			}
		});
		// set aria initially
		const ariaKey = el.dataset.i18nAria || el.getAttribute('data-i18n-aria');
		if (ariaKey) {
			t(ariaKey).then(label => el.setAttribute('aria-label', label)).catch(() => {});
		}
		return el;
	}

	async function init(opts = {}) {
		if (opts.defaultLang) defaultLang = opts.defaultLang;
		if (opts.path) languagesPath = opts.path;
		const start = (typeof opts.startLang !== 'undefined' ? opts.startLang : (opts.useBrowserLang ? getBrowserLang() : null)) || defaultLang;
		currentLang = start;
		setDocumentLang(currentLang);
		if (currentLang !== defaultLang) {
			await Promise.all([load(defaultLang), load(currentLang)]);
		} else {
			await load(currentLang);
		}
		// auto-translate on init
		await translatePage();
		// expose a synchronous translation function for legacy scripts
		try { window.__gnuchanosT = syncT; } catch (_) {}
		// auto-attach language selector if present
		try {
			if (typeof document !== 'undefined') {
				const sel = document.querySelector('#lang-select');
				if (sel) attachLangSelector(sel, { showNativeNames: true }).catch(() => {});
			}
		} catch (_) {}
		// notify listeners that locale is ready
		try { window.dispatchEvent(new Event('gnuchanos-locale')); } catch (_) {}
		return { lang: currentLang };
	}

	const api = { init, t, setLang, getLang, onLangChanged, translatePage, load, getAvailableLangs, attachLangSelector, reload, startWatching, stopWatching };
	try {
		if (typeof window !== 'undefined') {
			window.i18n = api;
			window.__gnuchanosT = syncT;
		}
	} catch (_) {}
	// Auto-init in background: attempt to load default/current language
	(async () => {
		try { await api.init(); } catch (_) {}
	})();
	return api;
})();


