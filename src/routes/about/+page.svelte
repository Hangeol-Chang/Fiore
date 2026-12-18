<script>
	import ResponsiveImage from '$lib/components/ui/ResponsiveImage.svelte';
	import LogoDivider from '$lib/components/ui/LogoDivider.svelte';
	import AboutVision from '$lib/components/about/AboutVision.svelte';
	import ValuesStage from '$lib/components/about/ValuesStage.svelte';
	import MembershipHero from '$lib/components/about/MembershipHero.svelte';
	import History from '$lib/components/about/History.svelte';
	import { photo } from '$lib/components/about/photos.js';
	import { reveal } from '$lib/actions/reveal.js';
	import '$lib/components/logo/logo.css';

	// 구분선의 로고 선은 화면에 들어올 때 그린다
	function draw(node) {
		const io = new IntersectionObserver(([e]) => {
			if (!e.isIntersecting) return;
			node.classList.add('draw');
			io.disconnect();
		});
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}
</script>

<svelte:head>
	<title>About Us - Fiore</title>
</svelte:head>

<div>
	<section class="hero">
		<ResponsiveImage {...photo('hero', [800, 1600, 2400])} sizes="100vw" alt="" loading="eager" />
		<div class="hero-text">
			<h1>FIORE</h1>
			<p>Where Music Blooms<br />음악이 피어나는 곳</p>
		</div>
	</section>

	<div use:reveal>
		<section class="founder" aria-label="대표 소개">
			<figure>
				<ResponsiveImage {...photo('founder')} sizes="(max-width: 768px) 100vw, 50vw" alt="의자에 앉은 고정우 대표" />
			</figure>
			<blockquote>
				<p>공대 졸업하고 대기업을 다녔지만 '클래식 음악'이 너무 좋고 연주자들을 위한 기회가 너무 적은 대한민국에서 새로운 연주 기회를 만들어보고 싶었습니다.</p>
				<footer>대표 고정우</footer>
			</blockquote>
		</section>
	</div>

	<div use:reveal><AboutVision /></div>

	<div class="divider-space" use:draw><LogoDivider /></div>

	<div use:reveal><ValuesStage /></div>

	<div use:reveal><MembershipHero image={photo('sponsor')} /></div>

	<div class="divider-space" use:draw><LogoDivider /></div>

	<div use:reveal><History /></div>
</div>

<style lang="scss">
	.hero {
		position: relative;
		height: calc(100vh - 60px);
		height: calc(100svh - 60px);
		padding: 0;
		overflow: hidden;

		:global(img) {
			display: block;
			width: 100%;
			height: 100%;
			object-fit: cover;
			animation: hero-zoom 2s cubic-bezier(0.22, 1, 0.36, 1);
		}

		&::after {
			content: '';
			position: absolute;
			inset: 0;
			background: rgba(0, 0, 0, 0.45);
		}
	}

	@keyframes hero-zoom {
		from {
			transform: scale(1.08);
		}
	}

	.hero-text {
		position: absolute;
		inset: 0;
		z-index: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		padding: 14svh 16px 64px;
		text-align: center;

		h1,
		p {
			margin: 0;
			color: var(--color-on-primary);
			font-weight: 100;
		}

		h1 {
			font-size: 80px;
			letter-spacing: 0.5em;
			padding-left: 0.5em;
		}

		p {
			font-size: 24px;
			letter-spacing: 0.3em;
		}
	}

	.founder {
		display: grid;
		grid-template-columns: 1fr 1fr;
		align-items: center;
		padding: 112px 0 0;

		figure {
			height: min(62.5vw, 100svh - 60px);
			margin: 0;

			:global(img) {
				display: block;
				width: 100%;
				height: 100%;
				object-fit: cover;
				object-position: center 30%;
			}
		}

		blockquote {
			justify-self: center;
			max-width: 600px;
			margin: 0;
			padding: 0 48px;
		}

		p {
			margin: 0;
			font-size: 24px;
			font-weight: 200;
			line-height: 1.9;
		}

		footer {
			margin-top: 32px;
			font-size: 14px;
			font-weight: 300;
			color: var(--color-green-700);
		}
	}

	.divider-space {
		padding: 48px 0 88px;
	}

	@media (max-width: 768px) {
		.hero-text {
			h1 {
				font-size: 40px;
			}

			p {
				font-size: 16px;
			}
		}

		.founder {
			grid-template-columns: 1fr;
			gap: 40px;
			padding-top: 64px;

			figure {
				height: 125vw;
			}

			blockquote {
				padding: 0 24px;
			}

			p {
				font-size: 20px;
			}
		}

		.divider-space {
			padding: 16px 0 48px;
		}
	}
</style>
