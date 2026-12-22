<script>
	import { onMount } from 'svelte';
	import ResponsiveImage from '$lib/components/ui/ResponsiveImage.svelte';
	import { photo } from './photos.js';

	const slides = [
		['play-1', '피아노 건반 앞에서 연주하는 고정우 대표'],
		['play-2', '피아노를 연주하는 고정우 대표'],
		['play-3', '피아노 앞에서 정면을 보는 고정우 대표'],
		['play-4', '피아노 앞에 앉아 옆을 보는 고정우 대표']
	];

	let track;
	let index = $state(0);
	let seen = $state(false);
	let touch = $state(false);

	const go = (i) =>
		track.scrollTo({
			left: Math.max(0, Math.min(slides.length - 1, i)) * track.clientWidth,
			behavior: 'smooth'
		});

	function onkeydown(e) {
		const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
		if (!step) return;
		e.preventDefault();
		go(index + step);
	}

	onMount(() => {
		const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: 0.5 });
		io.observe(track);
		return () => io.disconnect();
	});
</script>

<section class="vision">
	<div class="media">
		<h2>Our Vision</h2>
		<div class="carousel" class:seen class:touch aria-roledescription="carousel" aria-label="고정우 대표 사진">
			<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
			<div
				class="track"
				role="group"
				tabindex="0"
				bind:this={track}
				{onkeydown}
				onscroll={() => (index = Math.round(track.scrollLeft / track.clientWidth))}
				ontouchstart={() => (touch = true)}
				ontouchend={() => (touch = false)}
				ontouchcancel={() => (touch = false)}
			>
				{#each slides as [name, alt]}
					<figure><ResponsiveImage {...photo(name)} {alt} sizes="(max-width: 768px) 100vw, 65vw" /></figure>
				{/each}
			</div>
			<!-- 시간 바가 다 차면 다음 사진. 슬라이드가 바뀌면 처음부터 다시 찬다 -->
			<div class="bar" aria-hidden="true">
				{#key index}
					<i onanimationend={() => go((index + 1) % slides.length)}></i>
				{/key}
			</div>
		</div>
	</div>
	<p>
		Fiore는 연주자의 음악이<br />
		가장 아름답게 피어날 수 있도록,<br /><br />
		아티스트가 무대를 소모하는 것이 아닌<br />
		아티스트가 빛나는 무대를 만드는 것.<br />
		그것이 피오레의 핵심 목표입니다.
	</p>
</section>

<style lang="scss">
	.vision {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 65%);
		align-items: center;
		padding: 112px 0 34px;
	}

	p {
		order: -1;
		justify-self: center;
		margin: 0;
		padding: 0 24px;
		line-height: 1.9;
	}

	.media {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: start;
		min-width: 0;
	}

	h2 {
		writing-mode: vertical-rl;
		transform: rotate(180deg);
		position: relative;
		z-index: 1;
		/* -.08em: 글자 밑선 아래와 끝 글자 옆의 빈 공간만큼 당겨 사진에 붙인다 */
		margin: -0.08em -0.08em 0 0;
		font-size: 88px;
		font-weight: 100;
		line-height: 0.85;
		white-space: nowrap;
		color: #34180f;
	}

	.carousel {
		position: relative;
		min-width: 0;
	}

	.track {
		display: flex;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;

		&:focus-visible {
			outline: 2px solid var(--color-green-500);
			outline-offset: 4px;
		}
	}

	figure {
		flex: 0 0 100%;
		aspect-ratio: 3 / 2;
		margin: 0;
		scroll-snap-align: center;

		:global(img) {
			display: block;
			width: 100%;
			height: 100%;
			object-fit: cover;
		}

		/* 세로 사진: 얼굴과 건반이 남게 자른다 */
		&:first-child :global(img) {
			object-position: center 35%;
		}
	}

	.bar {
		position: absolute;
		left: 0;
		right: 0;
		top: calc(100% + 16px);
		height: 2px;
		background: var(--color-green-200);

		i {
			display: block;
			height: 100%;
			background: var(--color-green-500);
			transform: scaleX(0);
			transform-origin: left;
			animation: fill 4s linear forwards;
			animation-play-state: paused;
		}
	}

	.carousel.seen .bar i {
		animation-play-state: running;
	}

	.carousel:is(:hover, :focus-within, .touch) .bar i {
		animation-play-state: paused;
	}

	@keyframes fill {
		to {
			transform: scaleX(1);
		}
	}

	@media (max-width: 768px) {
		.vision {
			grid-template-columns: minmax(0, 1fr);
			gap: 56px;
			padding-top: 64px;
		}

		p {
			order: 0;
			justify-self: start;
		}

		.media {
			padding-left: 16px;
		}

		h2 {
			font-size: 40px;
		}
	}
</style>
