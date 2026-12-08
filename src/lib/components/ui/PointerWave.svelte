<script>
	// 부모(position: relative; isolation: isolate) 배경에서, 마우스가 들어온 지점부터 파형이 퍼지며 채움.
	// 키보드 포커스는 중앙에서 시작. 벗어나면 계속 퍼지며 옅어져 사라짐 (LogoAreaWave와 같은 움직임)
	import { cssMs } from '$lib/utils/motion.js';

	let root;
	let drops = $state([]);
	let n = 0;

	function start(x, y) {
		const { width, height } = root.getBoundingClientRect();
		x ??= width / 2;
		y ??= height / 2;
		// 가장 먼 모서리까지의 거리라야 카드 전체가 덮인다
		const r = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
		drops.push({ k: n++, x, y, r, out: false });
	}

	function stop() {
		const d = drops.findLast((d) => !d.out);
		if (!d) return;
		d.out = true;
		setTimeout(() => (drops = drops.filter((x) => x !== d)), cssMs('--dur-slow', 800) + 50);
	}

	$effect(() => {
		const card = root.parentElement;
		const listeners = {
			pointerenter: (e) => {
				const box = card.getBoundingClientRect();
				start(e.clientX - box.left, e.clientY - box.top);
			},
			pointerleave: stop,
			focusin: (e) => e.target.matches(':focus-visible') && start(),
			focusout: stop
		};
		for (const [type, fn] of Object.entries(listeners)) card.addEventListener(type, fn);
		return () => {
			for (const [type, fn] of Object.entries(listeners)) card.removeEventListener(type, fn);
		};
	});
</script>

<span class="wave" bind:this={root} aria-hidden="true">
	{#each drops as d (d.k)}
		<span class="drop" class:out={d.out} style="--x: {d.x}px; --y: {d.y}px; --r: {d.r}px">
			<i class="fill"></i>
			<i class="ring" style="--delay: 0s"></i>
			<i class="ring" style="--delay: calc(var(--dur-slow) * 0.25)"></i>
			<i class="ring" style="--delay: calc(var(--dur-slow) * 0.5)"></i>
		</span>
	{/each}
</span>

<style>
	.wave {
		position: absolute;
		inset: 0;
		z-index: -1;
		overflow: hidden;
		pointer-events: none;
	}
	.drop {
		opacity: 1;
		transition: opacity var(--dur-slow) linear;
	}
	.drop.out {
		opacity: 0;
	}
	i {
		position: absolute;
		left: calc(var(--x) - var(--r));
		top: calc(var(--y) - var(--r));
		width: calc(var(--r) * 2);
		height: calc(var(--r) * 2);
		border-radius: 50%;
		transform: scale(0);
		animation: spread calc(var(--dur-slow) * 4) cubic-bezier(0.12, 0.45, 0.2, 1) forwards;
	}
	.fill {
		background: color-mix(in srgb, var(--color-surface-tint) 50%, transparent);
	}
	.ring {
		box-sizing: border-box;
		border: 1.5px solid var(--color-green-300);
		animation:
			spread calc(var(--dur-slow) * 4) cubic-bezier(0.12, 0.45, 0.2, 1) var(--delay) forwards,
			fade calc(var(--dur-slow) * 4) linear var(--delay) forwards;
	}
	@keyframes spread {
		to { transform: scale(1); }
	}
	@keyframes fade {
		from { opacity: 0.9; }
		to { opacity: 0; }
	}
</style>
