// About 사진은 미리 줄인 WebP(800/1600, 첫 화면만 2400)를 쓴다.
const files = import.meta.glob('../../assets/images/about/redesign/*.webp', {
	eager: true,
	query: '?url',
	import: 'default'
});
const url = (name, width) => files[`../../assets/images/about/redesign/${name}-${width}.webp`];

export function photo(name, widths = [800, 1600]) {
	return {
		src: url(name, widths[0]),
		srcset: widths.map((w) => `${url(name, w)} ${w}w`).join(', ')
	};
}
