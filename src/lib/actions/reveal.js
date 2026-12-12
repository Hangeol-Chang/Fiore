import { prefersReducedMotion } from '$lib/utils/motion.js';

// 상단이 화면 아래쪽 30% 선을 넘으면 Our Vision처럼 아래에서 떠오르며 나타나고, 다시 숨지 않음.
// JS 꺼짐/IO 없음/모션 줄이기면 아무것도 안 해서 처음부터 보임.
export function reveal(node, rootMargin = '0px 0px -30% 0px') {
	if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
	node.style.opacity = '0';
	node.style.transform = 'translateY(40px)';
	const io = new IntersectionObserver(([e]) => {
		if (!e.isIntersecting) return;
		const ease = '2s cubic-bezier(0.22, 1, 0.36, 1)';
		node.style.transition = `opacity ${ease}, transform ${ease}`;
		node.style.opacity = '1';
		node.style.transform = 'none';
		io.disconnect();
		// 비율(threshold) 대신 rootMargin: 화면보다 긴 섹션도 반드시 나타남
	}, { rootMargin });
	io.observe(node);
	return { destroy: () => io.disconnect() };
}
