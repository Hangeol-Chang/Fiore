<script>
	import { onMount, tick } from 'svelte';
	import ResponsiveImage from '$lib/components/ui/ResponsiveImage.svelte';
	import texture from '$lib/assets/images/home/main_bg.webp';
	import { photo } from './photos.js';

	const HEADER = 60;
	const LETTERS = [...'FIORE'];

	const values = [
		{
			title: '고객이 아닌 소속 아티스트',
			desc: '연주자가 그저 기획사의 고객이 아닌 소속 아티스트로서 오직 음악에만 집중할 수 있는 무대를 만들어 나갑니다.',
			where: 'left',
			image: 'painting',
			alt: '나무 아래 피아노를 치는 그림'
		},
		{
			title: '아티스트와 팬덤',
			desc: "인터뷰, 연주회 홍보 프로모션 등 아티스트 홍보 뿐만이 아니라 '팬덤'을 만들어 나갈 수 있는 다양한 컨텐츠를 제작해 나갑니다.",
			where: 'right',
			image: 'strings',
			alt: '그랜드 피아노 내부의 현'
		},
		{
			title: '오늘의 신예, 내일의 거장',
			desc: '숨겨진 보석 같은 신예 아티스트를 발굴하고 그들의 무대를 지원해 나갑니다.',
			where: 'bottom',
			image: 'stage',
			alt: 'Hall Fioreum 무대와 그랜드 피아노'
		},
		{
			title: '사랑하는 마음, Amo',
			desc: '음악을 사랑하는 아마추어들을 위한 다양한 무대를 제공해드립니다.',
			where: 'left',
			image: 'chairs',
			alt: 'Hall Fioreum 객석 의자'
		},
		{
			title: '무대의 다양성',
			desc: '단순히 이름만 걸고 하는 연주회가 아닌 다양한 기획 무대를 통해 단순한 관람을 넘어 새로운 경험을 선사해드립니다.',
			where: 'right',
			image: 'side',
			alt: '옆에서 본 Hall Fioreum의 그랜드 피아노'
		}
	];

	let stage;
	let motion = $state(false);
	let progress = $state(0); // 글자 가로 위치 (0 ~ 4)
	let current = $state(0);
	let near = $state(false);

	// 스크롤 한 번(휠을 굴렸다 멈춤, 스와이프 한 번)에 글자 하나씩 넘긴다
	let locked = false;
	let startedAt = 0;
	let timer;
	let touchY = null;
	let swiped = false;

	// 입력이 끊기고 이동 애니메이션이 끝나야 다음 입력을 받는다
	function hold() {
		clearTimeout(timer);
		timer = setTimeout(() => (locked = false), Math.max(200, 700 - (performance.now() - startedAt)));
	}

	function go(top) {
		locked = true;
		startedAt = performance.now();
		scrollTo({ top, behavior: 'smooth' });
		hold();
	}

	// delta만큼 스크롤할 때 멈춰 설 위치. 평소대로 스크롤해도 되면 null
	function stepTarget(delta) {
		const r = stage.getBoundingClientRect();
		const top = r.top + scrollY - HEADER;
		const range = r.height - (innerHeight - HEADER);
		const last = values.length - 1;
		if (scrollY < top - 1) return delta > 0 && scrollY + delta >= top ? top : null;
		if (scrollY > top + range + 1)
			return delta < 0 && scrollY + delta <= top + range ? top + range : null;
		const i = ((scrollY - top) / range) * last;
		const next = delta > 0 ? Math.floor(i + 0.05) + 1 : Math.ceil(i - 0.05) - 1;
		return next < 0 || next > last ? null : top + (range * next) / last;
	}

	function onwheel(e) {
		const delta = e.deltaY * (e.deltaMode === 1 ? 40 : 1);
		if (!delta || e.ctrlKey) return;
		if (locked) {
			e.preventDefault();
			hold();
			return;
		}
		const top = stepTarget(delta);
		if (top === null) return;
		e.preventDefault();
		go(top);
	}

	function ontouchstart(e) {
		touchY = e.touches.length === 1 ? e.touches[0].clientY : null;
		swiped = false;
	}

	// shortcut: 섹션 밖에서 시작한 빠른 스와이프의 관성은 못 막아 글자를 건너뛸 수 있다
	function ontouchmove(e) {
		if (touchY === null || e.touches.length !== 1) return;
		const delta = touchY - e.touches[0].clientY;
		const top = swiped || !delta ? null : stepTarget(delta);
		if (!swiped && !locked && top === null) return;
		if (e.cancelable) e.preventDefault();
		if (!swiped && !locked && Math.abs(delta) > 30) {
			swiped = true;
			go(top);
		}
	}

	function update() {
		if (!motion) return;
		const r = stage.getBoundingClientRect();
		const n = values.length;
		const frac = Math.min(1, Math.max(0, (HEADER - r.top) / (r.height - (innerHeight - HEADER))));
		progress = frac * (n - 1);
		current = Math.round(progress);
		near = r.top < innerHeight * 0.5;
	}

	// JS가 없으면 사진과 글이 차례로 쌓인 상태로 보인다
	onMount(() => {
		motion = true;
		tick().then(update);

		// window의 wheel/touchmove는 기본이 passive라 직접 등록해야 막을 수 있다
		const events = { wheel: onwheel, touchstart: ontouchstart, touchmove: ontouchmove };
		for (const [name, handler] of Object.entries(events))
			addEventListener(name, handler, { passive: false });
		return () => {
			clearTimeout(timer);
			for (const [name, handler] of Object.entries(events)) removeEventListener(name, handler);
		};
	});
</script>

<svelte:head>
	<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&display=swap" />
</svelte:head>

<svelte:window onscroll={update} onresize={update} />

<section
	class="stage"
	class:motion
	bind:this={stage}
	aria-label="Fiore의 가치"
	style="--p: {progress}; --texture: url({texture})"
>
	<div class="pin">
		{#each values as value, i}
			<article
				class="panel {value.where}"
				class:active={motion && near && current === i}
				class:past={i < current}
			>
				<figure>
					<ResponsiveImage
						{...photo(value.image)}
						alt={value.alt}
						sizes="(max-width: 768px) 100vw, {value.where === 'bottom' ? '100vw' : '50vw'}"
					/>
				</figure>
				<div class="copy">
					<div class="strip" aria-hidden="true">
						{#each LETTERS as letter, k}
							<span class:on={k === i}>{letter}</span>
						{/each}
					</div>
					<div class="desc">
						<h3>{value.title}</h3>
						<p>{value.desc}</p>
					</div>
				</div>
			</article>
		{/each}
	</div>
</section>

<style lang="scss">
	.stage {
		padding: 0;
	}

	.panel {
		display: grid;
		grid-template-columns: 1fr 1fr;
		align-items: center;

		&.right figure {
			order: 2;
		}

		&.bottom {
			grid-template-columns: 1fr;

			figure {
				order: 2;
			}
		}
	}

	figure {
		height: 80vh;
		margin: 0;
		overflow: hidden;

		:global(img) {
			display: block;
			width: 100%;
			height: 100%;
			object-fit: cover;
		}
	}

	.copy {
		--cell: 300px;
		padding: 64px 0;
		overflow: hidden;
		text-align: center;
	}

	/* 전역의 * { font-family }를 덮어야 하므로 자식까지 지정한다 */
	.copy,
	.copy * {
		font-family: 'Gowun Batang', serif;
		font-weight: 400;
	}

	.copy .strip {
		display: flex;
		justify-content: center;
		font-size: 220px;
		line-height: 1;
	}

	.copy .strip span {
		font-weight: 700;
		background: var(--texture);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;

		&:not(.on) {
			display: none;
		}
	}

	.desc {
		max-width: 520px;
		margin: 24px auto 0;
		padding: 0 24px;

		h3 {
			margin: 0;
			font-size: 22px;
			font-weight: 700;
		}

		p {
			margin: 16px 0 0;
			font-size: 17px;
			line-height: 1.7;
			color: var(--color-green-700);
		}
	}

	/* 화면을 고정하고 스크롤에 따라 단계가 바뀐다 */
	.motion {
		height: 300vh;

		.pin {
			position: sticky;
			top: 60px;
			height: calc(100vh - 60px);
			height: calc(100svh - 60px);
			overflow: hidden;
		}

		.panel {
			position: absolute;
			inset: 0;
			display: block;
		}

		figure {
			position: absolute;
			top: 0;
			bottom: 0;
			width: 50%;
			height: auto;
			transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
		}

		.left figure {
			left: 0;
			transform: translateX(-101%);
		}

		.right figure {
			right: 0;
			transform: translateX(101%);
		}

		.bottom figure {
			left: 0;
			top: auto;
			width: 100%;
			height: 55%;
			transform: translateY(101%);
		}

		.panel.active figure {
			transform: none;
		}

		.copy {
			position: absolute;
			z-index: 2;
			top: 0;
			bottom: 0;
			width: 50%;
			display: flex;
			flex-direction: column;
			justify-content: center;
			padding: 0;
		}

		.left .copy {
			right: 0;
		}

		.right .copy {
			left: 0;
		}

		.bottom .copy {
			width: 100%;
			bottom: 55%;

			.strip {
				font-size: 160px;
			}
		}

		.copy .strip {
			justify-content: flex-start;
			margin-left: calc(50% - var(--cell) / 2);
			transform: translateX(calc(var(--p, 0) * var(--cell) * -1));
			opacity: 0;
			transition: opacity 0.4s;

			span {
				display: block;
				flex: 0 0 var(--cell);
				opacity: 0.14;

				&.on {
					opacity: 1;
				}
			}
		}

		.desc {
			width: 100%;
			opacity: 0;
			transform: translateY(64px);
			transition:
				opacity 0.5s,
				transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
		}

		.past .desc {
			transform: translateY(-64px);
		}

		.active .copy .strip {
			opacity: 1;
		}

		.active .desc {
			opacity: 1;
			transform: none;
			transition-delay: 0.25s;
		}
	}

	@media (max-width: 768px) {
		.panel,
		.panel.bottom {
			grid-template-columns: 1fr;
		}

		figure {
			height: auto;
			aspect-ratio: 4 / 5;
		}

		.panel.right figure,
		.panel.bottom figure {
			order: 0;
		}

		.copy {
			--cell: 170px;
			padding: 48px 0;
		}

		.copy .strip,
		.motion .bottom .copy .strip {
			font-size: 128px;
		}

		.motion {
			figure {
				aspect-ratio: auto;
				left: 0;
				right: 0;
				width: 100%;
				height: 50%;
			}

			.left figure {
				bottom: auto;
			}

			.right figure {
				top: auto;
			}

			.copy,
			.bottom .copy {
				width: 100%;
				left: 0;
			}

			.left .copy {
				top: 50%;
				bottom: 0;
			}

			.right .copy,
			.bottom .copy {
				top: 0;
				bottom: 50%;
			}
		}
	}
</style>
