<script>
    import { afterNavigate } from "$app/navigation";
    import MembershipHero from "@/components/about/MembershipHero.svelte";
    import Button from "$lib/components/ui/Button.svelte";
    import ResponsiveImage from "$lib/components/ui/ResponsiveImage.svelte";
    import LogoDivider from "$lib/components/ui/LogoDivider.svelte";
    import PointerWave from "$lib/components/ui/PointerWave.svelte";
    import SponsorInquiryDialog from "$lib/components/about/SponsorInquiryDialog.svelte";
    import closingPhoto from "$lib/assets/images/about/membership_wallpaper.webp";
    import leaflet from "$lib/assets/images/about/sponsorship_leaflet.webp";
    import bookSponsors from "$lib/assets/images/about/sponsorship_program_book_sponsors.webp";
    import bookAds from "$lib/assets/images/about/sponsorship_program_book_ads.webp";
    import adScreen from "$lib/assets/images/about/sponsorship_ad_screen.webp";

    const benefits = [
        ['Fiore Art & Ent. 기획 공연 초대권 (1인 2매)', '2회 지급', '5회 지급'],
        ['Fiore Art & Ent. 기획 공연 할인 제공', 'O', 'O'],
        ['연간 개인 후원명단 등재', 'O', 'O'],
        ['시리즈 공연 관람 시 멤버십 기프트 증정', '없음', 'O'],
        ['가입 금액', '100,000원', '300,000원']
    ];

    // Smooth scrolling starts only after SvelteKit has done its own scroll into this page
    let ready = $state(false);
    let inquiry;
    afterNavigate(() => { ready = true; });
</script>

<svelte:head>
    <title>2027 Sponsorship & Membership | Fiore</title>
</svelte:head>

<div class="membership-page" class:ready>
    <MembershipHero canClick={false}/>

    <div class="body">
        <h1>2027<br />Sponsorship & Membership</h1>

        <div class="overview">
            <div class="summary">
                <PointerWave />
                <h2><a href="#sponsorship">01 Sponsorship</a></h2>
                <p>연주회 별 Fiore Art & Ent. 및 연주자 공식 후원사<br />후원 종류와 금액에 따른 광고물 등 기재</p>
                <div class="stat">
                    <h3>Fiore 누적 관객</h3>
                    <p>2026 약 1200 명<br />2027 예상 관객 약 1800–2000명</p>
                </div>
            </div>
            <LogoDivider />
            <div class="summary">
                <PointerWave />
                <h2><a href="#membership">02 Membership</a></h2>
                <p>Fiore Art & Ent. 개인 멤버십<br />멤버십 등급에 따른 혜택 제공</p>
                <div class="stat">
                    <h3>Fiore 멤버십 혜택</h3>
                    <p>2026 멤버십 지급 혜택<br />총 약 150만원 상당의 초대권 및 할인 혜택</p>
                </div>
            </div>
        </div>

        <LogoDivider />

        <section id="sponsorship" aria-labelledby="sponsorship-title">
            <h2 id="sponsorship-title">01 Sponsorship</h2>
            <p>피오레아트앤엔터는 2026년 3월 21일 피오레움 개관식 이후 2026년 11월까지 총 1,192명의 관객을 유치하며 다양한 아티스트들과 함께 무대를 만들어왔습니다.</p>
            <p>다가오는 2027년에는 더욱 다채로운 콘서트 시리즈와 새로운 아티스트들의 무대를 선보이고자 합니다.</p>
            <p>그 여정에 함께하며 아티스트들의 음악과 예술 활동을 응원해 주실 후원사 및 협찬 파트너를 모집합니다.</p>

            <h3>Concert Sponsorship</h3>
            <ol class="methods">
                <li>
                    <h4>1. 연주자별 후원</h4>
                    <ul>
                        <li>연주자별 연주회 진행 1달 전 모집</li>
                        <li>후원 연주회 리플랫 후면 후원사 이름 기재 / 대표자 1명 초대권 2장 지급</li>
                    </ul>
                    <figure>
                        <ResponsiveImage src={leaflet} width={1440} height={1024} sizes="(max-width: 768px) 100vw, 720px" alt="리플렛 후면 예시: Sponsor 제목 아래 후원사 이름 칸" class="mock" />
                        <figcaption>가로 배너 사이즈 : 가로 폭 300 px / 세로 자율</figcaption>
                    </figure>
                </li>
                <li>
                    <h4>2. 시리즈 연주회 후원</h4>
                    <ul>
                        <li>시리즈 콘서트 별 모집</li>
                        <li>공연 시리즈 기간 동안 연주회 별 프로그램 북 광고 기재 및 공식 후원사 List 명단 기재</li>
                    </ul>
                    <figure>
                        <div class="books">
                            <ResponsiveImage src={bookSponsors} width={1440} height={1026} sizes="(max-width: 768px) 100vw, 354px" alt="프로그램 북 예시: Series Sponsor 명단 칸" class="mock" />
                            <ResponsiveImage src={bookAds} width={960} height={684} sizes="(max-width: 768px) 100vw, 354px" alt="프로그램 북 예시: 두 면의 광고 지면" class="mock" />
                        </div>
                        <figcaption>가로 배너 사이즈 : 가로 폭 630 px / 세로 자율<br />시리즈 콘서트 후원 시 연주회별 리플렛 스폰서 로고 자동 기재</figcaption>
                    </figure>
                </li>
                <li>
                    <h4>3. 연주회 진행 시 광고 상영</h4>
                    <ul>
                        <li>시리즈 공연 별 후원 모집</li>
                        <li>공연 시 공연 시작 전 상영 영상에 광고 영상 (1–3분) 삽입되어 상영</li>
                    </ul>
                    <figure class="beside">
                        <ResponsiveImage src={adScreen} width={640} height={800} sizes="320px" alt="스탠드 화면 예시: 1920 X 1080 p (FHD) 광고 영상 1-3분" class="mock" />
                        <figcaption>외부 공연 진행 시 스크린 상영을 통해 상영 진행<br />광고 후원 시 프로그램북 후원 List 자동 기재</figcaption>
                    </figure>
                </li>
                <li>
                    <h4>4. 포스터 공식 후원사 기재</h4>
                    <ul>
                        <li>전체 후원사 중 상위 5개 업체 및 기업 (또는 개인) 시리즈 연주회 포스터 제작 시 공식 후원사 기재</li>
                    </ul>
                </li>
            </ol>

            <div class="join">
                <Button onclick={() => inquiry.open()}>문의하기</Button>
                <SponsorInquiryDialog bind:this={inquiry} />
            </div>
        </section>

        <LogoDivider />

        <section id="membership" aria-labelledby="membership-title">
            <h2 id="membership-title">02 Membership</h2>
            <p>Fiore 는 멤버십 회원 여러분의 소중한 후원에 감사하는 마음을 담아, 다양한 공연 관람 혜택과 특별한 예우를 제공하고 있습니다.</p>
            <p>2026년 한 해 동안 피오레 멤버십 회원분들께 제공된 공연 할인 및 초대권 혜택은 총 약 150만원 상당의 혜택이 제공되었습니다.</p>
            <p>여러분의 후원은 아티스트가 더 많은 무대에 설 수 있는 힘이 되고, 피오레는 그 감사한 마음을 다양한 혜택으로 돌려드리고자 합니다.</p>

            <div class="tiers">
                <table>
                    <thead>
                        <tr>
                            <th scope="col">혜택</th>
                            <th scope="col">Silver</th>
                            <th scope="col">Gold</th>
                        </tr>
                    </thead>
                    <tbody>
                        {#each benefits as [name, silver, gold]}
                            <tr>
                                <th scope="row">{name}</th>
                                <td data-tier="Silver">{silver}</td>
                                <td data-tier="Gold">{gold}</td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
                {#each { length: 3 } as _}<div class="column"><PointerWave /></div>{/each}
            </div>

            <div class="join">
                <Button href="https://forms.gle/ZYteHkzhoC23wp6SA">멤버십 가입하기</Button>
            </div>
        </section>
    </div>

    <div class="closing">
        <ResponsiveImage src={closingPhoto} sizes="100vw" alt="" class="closing-image" />
        <p>2027년을 함께 해주실 분들과 함께 Fiore Art & Ent. 의 기획 공연 무대에 오르는 연주자들의 음악이 피어나는 순간이 만들어질 수 있기를 바랍니다.</p>
    </div>
</div>

<style lang="scss">
    /* :has keeps smooth scrolling off other pages, because page CSS stays loaded after navigation */
    @media (prefers-reduced-motion: no-preference) {
        :global(html:has(.membership-page.ready)) {
            scroll-behavior: smooth;
        }
    }

    /* Reset the global spacing and type; element selectors so that the class rules below win */
    h1, h2, h3, h4, p, ul, ol, li, section, figure {
        margin: 0;
        padding: 0;
    }
    p, li, th, td, span, a, figcaption {
        font-size: 16px;
        font-weight: 400;
        line-height: 1.7;
    }
    h1, h2, h3, h4 {
        font-weight: 200;
        line-height: 1.3;
    }
    h1 {
        font-size: clamp(32px, 6vw, 56px);
        font-weight: 100;
        letter-spacing: 0.08em;
        text-align: center;
    }
    h2 { font-size: 32px; }
    h3, h4 { font-size: 24px; }

    h2 a {
        font: inherit;
    }

    .body {
        max-width: var(--content-max);
        margin: 0 auto;
        padding: var(--space-6) var(--space-4);
    }

    .overview {
        display: grid;
        grid-template-columns: 1fr 1fr;
        margin-top: var(--space-6);

        @media (--tablet) {
            grid-template-columns: 1fr;
            row-gap: var(--space-6);
        }
    }

    .summary {
        display: flex;
        flex-direction: column;
        gap: var(--space-4);
        padding: var(--space-3);
        text-align: center;
        /* keeps PointerWave behind the text but above the page */
        position: relative;
        isolation: isolate;

        & ~ .summary {
            border-left: 1px solid var(--color-border);
        }

        @media (--tablet) {
            & ~ .summary {
                border-left: 0;
            }
        }
    }

    /* LogoDivider replaces the plain lines; the overview one is only for the stacked layout */
    .overview > :global(.divider) {
        display: none;
        margin-top: 0;

        @media (--tablet) {
            display: flex;
        }
    }
    .body > :global(.divider) {
        margin-top: var(--space-6);
    }

    .stat {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
        padding: var(--space-5) var(--space-3);
        background: var(--color-surface-tint);
        border-radius: var(--radius);
    }

    section {
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
        margin-top: var(--space-6);
        /* clears the 60px fixed header and its progress bar, with room above the heading */
        scroll-margin-top: calc(62px + var(--space-5));
    }

    section > h3 {
        margin-top: var(--space-5);
    }

    .methods {
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: var(--space-6);

        > li {
            display: flex;
            flex-direction: column;
            gap: var(--space-3);
        }

        ul {
            padding-left: var(--space-4);

            li {
                list-style: '- ';
            }
        }
    }

    figure {
        display: flex;
        flex-direction: column;
        align-items: center;
        /* one height for every example image; 63vw keeps the widest (about 1.41:1) inside a phone */
        --mock-height: min(360px, 63vw);
    }
    figcaption {
        margin-top: var(--space-2);
        text-align: center;
    }

    /* caption next to the image; wraps below it when the screen is too narrow */
    .beside {
        flex-flow: row wrap;
        /* the caption's last line sits on the image's bottom edge */
        align-items: last baseline;
        justify-content: center;
        gap: var(--space-2) var(--space-5);

        figcaption {
            margin-top: 0;
            text-align: left;
        }

        :global(.mock) {
            border: 0;
        }
    }

    figure :global(.mock) {
        display: block;
        width: auto;
        height: var(--mock-height);
        /* the leaflet's white poster panel would otherwise blend into the page */
        border: 1px solid var(--color-green-200);
        border-radius: var(--radius);
    }

    .books {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: var(--space-3);
    }

    .join {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: var(--space-3) var(--space-5);
        margin-top: var(--space-5);
        /* the button labels would otherwise inherit the global div size, 12px on phones */
        font-size: 16px;
    }
    /* direct children only, so the inquiry dialog buttons keep their size */
    .join > :global(.btn) {
        padding: 12px 36px;
    }

    .tiers {
        position: relative;
        margin-top: var(--space-4);
    }
    /* one layer per table column; multiply keeps the text under the wave readable */
    .column {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        width: 50%;
        mix-blend-mode: multiply;

        & ~ .column {
            left: 50%;
            width: 25%;
        }
        & ~ .column ~ .column {
            left: 75%;
        }

        /* the table stacks into rows here, so there are no columns */
        @media (--tablet) {
            display: none;
        }
    }
    table {
        width: 100%;
        /* fixed widths so that the .column layers line up */
        table-layout: fixed;
        border-collapse: collapse;
        text-align: center;
    }
    th, td {
        padding: var(--space-3);
        border-bottom: 1px solid var(--color-green-200);
    }
    thead th:first-child {
        width: 50%;
    }
    thead th {
        font-size: 24px;
        font-weight: 200;
        border-bottom-color: var(--color-border);
    }
    tbody th {
        text-align: left;
    }

    @media (--tablet) {
        table, tbody, tr, th, td {
            display: block;
        }
        /* visually hidden, still read by screen readers */
        thead {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip-path: inset(50%);
        }
        tbody tr {
            padding: var(--space-3) 0;
            border-bottom: 1px solid var(--color-green-200);
        }
        tbody th, tbody td {
            padding: var(--space-1);
            border-bottom: 0;
            text-align: center;
        }
        tbody th {
            background: var(--color-surface-tint);
        }
        td::before {
            content: attr(data-tier) " : ";
        }
    }

    .closing {
        display: grid;

        :global(.closing-image) {
            grid-area: 1 / 1;
            width: 100%;
            height: 480px;
            object-fit: cover;
        }

        p {
            grid-area: 1 / 1;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: var(--space-6) max(var(--space-4), calc((100% - 720px) / 2));
            /* 60% black keeps white text above 4.5:1 even over a white photo */
            background: color-mix(in srgb, var(--color-on-surface) 60%, transparent);
            color: var(--color-on-primary);
            font-size: 18px;
            text-align: center;
        }
    }
</style>
