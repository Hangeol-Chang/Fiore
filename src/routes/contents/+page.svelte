<script>
    import ResponsiveImage from '$lib/components/ui/ResponsiveImage.svelte';
    import NavSection from "@/components/common/NavSection.svelte";
    import LogoDivider from "$lib/components/ui/LogoDivider.svelte";
    import LogoAreaWave from "$lib/components/logo/LogoAreaWave.svelte";
    import { reveal } from "$lib/actions/reveal.js";

    let { data } = $props();

    // 카드 최소 폭. 남는 공간은 카드가 나눠 갖는다. 한 카테고리는 최대 2줄이고, 넘치면 가로 스크롤
    const MIN_CARD = 240;
    const GAP = 24; // 1.5rem
    let gridWidth = $state(0);
    let waves = $state({}); // 영상 id -> LogoAreaWave (Artists 카드와 같은 호버 효과)

    const fit = $derived(Math.max(1, Math.floor((gridWidth + GAP) / (MIN_CARD + GAP))));
    // 영상이 적은 카테고리도 같은 폭을 쓴다. 측정 전(SSR)에는 최소 폭
    const card = $derived(gridWidth ? Math.floor((gridWidth - GAP * (fit - 1)) / fit) : MIN_CARD);

    /** 한 줄에 들어가는 카드 수. 2줄에도 안 들어가면 2줄을 유지한 채 열을 늘린다(가로 스크롤). */
    function columns(count) {
        return count > fit * 2 ? Math.ceil(count / 2) : Math.min(count, fit);
    }

    // 영상이 있는 카테고리만 노출
    const categories = $derived(data.categories.filter((c) => c.videos.length > 0));
</script>

<svelte:head>
    <title>Contents - Fiore</title>
</svelte:head>

<div>
    <NavSection title="Contents" bg />

    <div class="contents-section">
        {#each categories as category, i (category.id)}
            {#if i > 0}<LogoDivider />{/if}
            <section class="category">
                <h2 class="section-title">{category.name}</h2>

                <!-- reveal은 스크롤 컨테이너에 건다: 카드에 걸면 translateY가 컨테이너 안에서 세로 스크롤을 만든다 -->
                <div
                    class="video-grid"
                    bind:clientWidth={gridWidth}
                    style:grid-template-columns="repeat({columns(category.videos.length)}, {card}px)"
                    use:reveal={'0px 0px -10% 0px'}
                >
                    {#each category.videos as video (video.id)}
                        <a
                            class="video-card"
                            href="https://www.youtube.com/watch?v={video.youtube_id}"
                            target="_blank"
                            rel="noopener noreferrer"
                            onfocus={(e) => e.currentTarget.matches(':focus-visible') && waves[video.id].start()}
                            onblur={() => waves[video.id].stop()}
                        >
                            <div
                                class="thumbnail"
                                onpointerenter={() => waves[video.id].start()}
                                onpointerleave={() => waves[video.id].stop()}
                            >
                                <ResponsiveImage
                                    src="https://img.youtube.com/vi/{video.youtube_id}/mqdefault.jpg"
                                    sizes="{card}px"
                                    alt={video.title ?? ''}
                                />
                                <LogoAreaWave bind:this={waves[video.id]} />
                                <div class="play-icon" aria-hidden="true">▶</div>
                            </div>
                            {#if video.title}
                                <h5 class="video-title">{video.title}</h5>
                            {/if}
                        </a>
                    {/each}
                </div>
            </section>
        {:else}
            <p class="empty-message">준비 중입니다.</p>
        {/each}
    </div>
</div>

<style lang="scss">
    .contents-section {
        display: flex;
        flex-direction: column;
        gap: 3rem;
        padding: 8rem 2rem;
    }

    /* 전역 section의 상하 여백을 없앤다 */
    .category { padding-block: 0; }

    /* 간격은 flex gap이 정한다 */
    .contents-section > :global(.divider) { margin-top: 0; }

    .section-title {
        font-size: 1.8rem;
        font-weight: 300;
        letter-spacing: 0.05em;
        margin: 0 0 1.5rem;
    }

    .video-grid {
        display: grid;
        align-items: start;
        gap: 1.5rem;
        overflow-x: auto;
        padding-bottom: 0.75rem; /* 스크롤바 자리 */
    }

    .video-card {
        text-decoration: none;
        color: inherit;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;

        * { margin: 0; }

        &:focus-visible {
            outline: 2px solid var(--color-green-500);
            outline-offset: 2px;
        }

        .video-title {
            font-size: 1rem;
            font-weight: 400;
            line-height: 1.5;
            color: var(--color-on-surface);
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            line-clamp: 2;
            overflow: hidden;
        }
    }

    .thumbnail {
        position: relative;
        width: 100%;
        aspect-ratio: 16/9;
        overflow: hidden;
        background: var(--color-on-surface);

        :global(img) {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
        }

        // 전체를 덮는 어두운 오버레이 대신 가운데 작은 원: 파형을 가리지 않는다
        .play-icon {
            position: absolute;
            top: 50%;
            left: 50%;
            width: 3.5rem;
            height: 3.5rem;
            transform: translate(-50%, -50%);
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            font-size: 1.4rem;
            padding-left: 0.2rem; /* ▶ 글리프의 시각적 중심 보정 */
            color: var(--color-on-primary);
            background: rgba(0, 0, 0, 0.35);
            opacity: 0;
            transition: opacity 0.2s;
            pointer-events: none;
        }

        &:hover .play-icon { opacity: 1; }
    }

    .video-card:focus-visible .play-icon { opacity: 1; }

    .empty-message {
        color: var(--color-green-600);
    }
</style>
