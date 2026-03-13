const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const randint = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
//     Log level    ERROR    WARN     INFO     LOG      DEBUG    TRACE
const LL = { E: true, W: true, I: true, L: true, D: true, T: true };

function querySelectorByText(selector, text, parent = document) {
	Array.from(parent.querySelectorAll(selector)).find((el) =>
		el.textContent.includes(text),
	);
}

function redirectThroughGoogle(url) {
	window.open(
		`https://www.google.com/url?sa=t&url=${encodeURIComponent(url)}`,
		"_blank",
		"noopener,noreferrer",
	);
}

function parseHTMLToDOM(htmlString) {
	const temp = document.createElement("div");
	temp.innerHTML = htmlString.trim();
	return temp.firstChild;
}

function isIframe() {
	// Checks if current environment is iframe or standalone web page
	// Can also be checked using document.referrer but be aware that if it was redirected so it is not reliable(except one more redirect e.g. from google)
	if (window === window.top) return null;

	try {
		const _temp = window.top.location.href;
		return { origin: "same" };
	} catch {
		return { origin: "cross" };
	}
}

async function waitUntil(fn, timeout = 5000, interval = 250) {
	const startTime = Date.now();

	while (Date.now() - startTime < timeout) {
		const result = await fn();
		if (result) return result;

		// Wait for the next interval
		await new Promise((resolve) => setTimeout(resolve, interval));
	}

	return undefined; // Timed out
}

function isEqual(a, b) {
	return JSON.stringify(a) === JSON.stringify(b);
}

function secondsToHhMmSs(totalSeconds) {
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const seconds = Math.floor(totalSeconds % 60);

	const hh = String(hours).padStart(2, "0");
	const mm = String(minutes).padStart(2, "0");
	const ss = String(seconds).padStart(2, "0");

	return `${hh}:${mm}:${ss}`;
}

function milisecondsToHhMmSs(ms) {
	const totalSeconds = Math.floor(ms / 1000);
	return secondsToHhMmSs(totalSeconds);
}

function isDSTActive(date = new Date()) {
	const january = new Date(date.getFullYear(), 0, 1); // January 1st
	const currentOffset = date.getTimezoneOffset(); // in minutes
	const standardOffset = january.getTimezoneOffset(); // in minutes
	return currentOffset < standardOffset;
}

function setIntervalCount(callback, interval, count, _current = 0) {
	if (_current >= count) return;

	setTimeout(() => {
		try {
			callback();
		} catch {}

		this.setIntervalCount(callback, interval, count, _current + 1);
	}, interval);
}

async function callTimeout(fn, timeout = 5000) {
	return Promise.race([
		(async () => await fn())().catch(() => null),
		new Promise((resolve) => setTimeout(() => resolve(null), timeout)),
	]);
}
