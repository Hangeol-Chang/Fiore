import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { render } from 'svelte/server';
import { prefersReducedMotion } from '../src/lib/utils/motion.js';

let server;
const load = async (path) => (await server.ssrLoadModule(path)).default;
const html = (C, props) => render(C, { props }).body;

before(async () => {
	server = await createServer({
		configFile: false,
		mode: 'production',
		plugins: [svelte({ compilerOptions: { dev: false }, hot: false })],
		server: { middlewareMode: true },
		appType: 'custom',
		logLevel: 'silent'
	});
});
after(async () => server?.close());

test('모션 줄이기: SSR(window 없음)에서는 false', () => {
	assert.equal(prefersReducedMotion(), false);
});

test('모션 줄이기: matchMedia가 reduce면 true', () => {
	globalThis.window = { matchMedia: () => ({ matches: true }) };
	try {
		assert.equal(prefersReducedMotion(), true);
	} finally {
		delete globalThis.window;
	}
});

test('모션 줄이기: tokens.css가 reduce에서 --dur-*를 0s로 만든다', () => {
	const css = readFileSync(new URL('../src/lib/styles/tokens.css', import.meta.url), 'utf8');
	const block = css.match(/@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*?\}\s*\}/)?.[0] ?? '';
	assert.match(block, /--dur-fast:\s*0s/);
	assert.match(block, /--dur-slow:\s*0s/);
});

test('토큰: 붉은색 변수와 그라데이션·그림자가 없다', () => {
	const css = readFileSync(new URL('../src/lib/styles/tokens.css', import.meta.url), 'utf8');
	assert.doesNotMatch(css, /gradient|box-shadow|drop-shadow|\bred\b|crimson|#f00\b/i);
	for (const f of ['Button', 'TextField', 'StatusMessage']) {
		const src = readFileSync(new URL(`../src/lib/components/ui/${f}.svelte`, import.meta.url), 'utf8');
		assert.doesNotMatch(src, /gradient|box-shadow|drop-shadow|\bred\b/i, f);
	}
});

test('버튼: href가 있으면 <a>, 없으면 <button>', async () => {
	const Button = await load('/src/lib/components/ui/Button.svelte');
	const children = () => {};
	assert.match(html(Button, { href: '/x', children }), /<a /);
	assert.match(html(Button, { children }), /<button /);
	assert.match(html(Button, { children }), /type="button"/);
});

test('버튼: 알 수 없는 variant는 primary로 처리한다', async () => {
	const Button = await load('/src/lib/components/ui/Button.svelte');
	assert.match(html(Button, { variant: 'nope', children: () => {} }), /class="btn primary/);
	assert.match(html(Button, { variant: 'secondary', children: () => {} }), /class="btn secondary/);
});

test('입력: error가 있으면 에러 상태가 보이고, 없으면 보이지 않는다', async () => {
	const TextField = await load('/src/lib/components/ui/TextField.svelte');
	const withError = html(TextField, { label: '이름', error: '다시 입력해 주세요' });
	assert.match(withError, /다시 입력해 주세요/);
	assert.match(withError, /role="alert"/);
	assert.doesNotMatch(html(TextField, { label: '이름', error: '' }), /role="alert"/);
	assert.match(withError, /aria-invalid="true"/);
	const id = withError.match(/<input[^>]* id="([^"]+)"/)?.[1];
	assert.ok(id);
	assert.match(withError, new RegExp(`aria-describedby="${id}-err"`));
	assert.match(withError, new RegExp(`id="${id}-err"`));
	assert.match(withError, new RegExp(`<label for="${id}"`));
});

test('입력: multiline이면 textarea, 아니면 input', async () => {
	const TextField = await load('/src/lib/components/ui/TextField.svelte');
	assert.match(html(TextField, { label: 'a', multiline: true }), /<textarea/);
	assert.doesNotMatch(html(TextField, { label: 'a', multiline: true }), /<input/);
	assert.match(html(TextField, { label: 'a' }), /<input/);
});

test('입력: 호출자가 id를 넘겨도 라벨 연결이 깨지지 않는다', async () => {
	const TextField = await load('/src/lib/components/ui/TextField.svelte');
	const out = html(TextField, { label: 'a', id: 'hijack' });
	const id = out.match(/<input[^>]* id="([^"]+)"/)?.[1];
	assert.notEqual(id, 'hijack');
	assert.match(out, new RegExp(`<label for="${id}"`));
});

test('입력: 라벨이 항상 렌더링된다', async () => {
	const TextField = await load('/src/lib/components/ui/TextField.svelte');
	assert.match(html(TextField, { label: '이메일', value: '입력됨' }), /이메일/);
});

test('상태: 네 종류가 서로 다르게 렌더링되고 알 수 없는 kind는 empty', async () => {
	const StatusMessage = await load('/src/lib/components/ui/StatusMessage.svelte');
	const out = Object.fromEntries(
		['success', 'warning', 'error', 'empty', 'nope'].map((kind) => [kind, html(StatusMessage, { kind, message: 'm' })])
	);
	assert.match(out.success, /class="status success/);
	assert.match(out.warning, /class="status warning/);
	assert.match(out.error, /class="status error/);
	assert.match(out.empty, /class="status empty/);
	assert.match(out.nope, /class="status empty/);
	assert.doesNotMatch(out.empty, /<svg/);
	for (const k of ['success', 'warning', 'error']) assert.match(out[k], /<svg/);
});

test('ResponsiveImage: 변형이 모두 있으면 srcset에 240/600/1200/원본 너비가 들어간다', async () => {
	const ResponsiveImage = await load('/src/lib/components/ui/ResponsiveImage.svelte');
	const out = html(ResponsiveImage, {
		src: 'o.jpg', thumb: 't.jpg', mid: 'm.jpg', large: 'l.jpg', width: 2000, height: 3000, sizes: '50vw', alt: '사진'
	});
	assert.match(out, /srcset="t\.jpg 240w, m\.jpg 600w, l\.jpg 1200w, o\.jpg 2000w"/);
	assert.match(out, /sizes="50vw"/);
	assert.match(out, /alt="사진"/);
	assert.match(out, /width="2000"/);
	assert.doesNotMatch(out, /resize/);
});

test('ResponsiveImage: null 변형은 빠지고, 모두 null이고 width도 모르면 srcset 없이 원본만', async () => {
	const ResponsiveImage = await load('/src/lib/components/ui/ResponsiveImage.svelte');
	const part = html(ResponsiveImage, { src: 'o.jpg', thumb: 't.jpg', mid: null, large: 'l.jpg', width: 800, alt: '' });
	assert.match(part, /srcset="t\.jpg 240w, l\.jpg 1200w, o\.jpg 800w"/);
	const none = html(ResponsiveImage, { src: 'o.jpg', alt: '' });
	assert.doesNotMatch(none, /srcset/);
	assert.match(none, /src="o\.jpg"/);
});

test('ResponsiveImage: width를 모르면 원본은 srcset에서 빠지고 src로만 쓰인다', async () => {
	const ResponsiveImage = await load('/src/lib/components/ui/ResponsiveImage.svelte');
	const out = html(ResponsiveImage, { src: 'o.jpg', thumb: 't.jpg', mid: 'm.jpg', width: null, alt: '' });
	assert.match(out, /srcset="t\.jpg 240w, m\.jpg 600w"/);
	assert.doesNotMatch(out, /o\.jpg \d+w/);
});

test('후원·멤버십 페이지: PRD의 금액·횟수·인원·규격·문의 메일이 그대로 있다', () => {
	const src = readFileSync(new URL('../src/routes/about/membership/+page.svelte', import.meta.url), 'utf8');
	for (const s of [
		'약 1200 명', '약 1800–2000명', '1,192명', '약 150만원', '1달 전', '대표자 1명 초대권 2장',
		'가로 폭 300 px', '가로 폭 630 px', '1920 X 1080 p (FHD)', '1-3분', '상위 5개',
		'1인 2매', "'2회 지급', '5회 지급'", "'100,000원', '300,000원'", 'href="mailto:fioreartnent@gmail.com"'
	]) assert.ok(src.includes(s), s);
});

test('후원·멤버십 페이지: 영역 이동, 문의·가입 버튼, 1열 전환', () => {
	const src = readFileSync(new URL('../src/routes/about/membership/+page.svelte', import.meta.url), 'utf8');
	for (const id of ['sponsorship', 'membership']) {
		assert.ok(src.includes(`href="#${id}"`) && src.includes(`<section id="${id}"`), id);
	}
	assert.match(src, /prefers-reduced-motion: no-preference[\s\S]*scroll-behavior: smooth/);
	assert.ok(src.includes('<Button onclick={() => inquiry.open()}>문의하기</Button>'));
	assert.ok(src.includes('<Button href="https://forms.gle/ZYteHkzhoC23wp6SA">멤버십 가입하기</Button>'));
	assert.match(src, /\.overview \{[^}]*@media \(--tablet\) \{\s*grid-template-columns: 1fr;/);
});
