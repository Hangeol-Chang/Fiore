<script>
  import Button from '$lib/components/ui/Button.svelte';
  import ResponsiveImage from '$lib/components/ui/ResponsiveImage.svelte';
  import { PIANOLIFE_BACKEND_URL } from '$env/static/public';

  const API = `${PIANOLIFE_BACKEND_URL || 'http://localhost:8000'}/api/contents`;

  let categories = $state([]);
  let loading = $state(true);
  let newCategory = $state('');
  let open = $state({}); // 카테고리 id -> 펼침 여부
  let drafts = $state({}); // 카테고리 id -> { url, title } (영상 추가 입력값)

  async function load() {
    try {
      const res = await fetch(`${API}/`);
      categories = res.ok ? await res.json() : [];
    } catch (e) {
      console.error('Failed to load contents:', e);
    }
    loading = false;
  }

  /** FormData로 요청하고, 실패하면 알림. 성공 여부를 돌려주고 목록은 다시 읽는다. */
  async function send(path, method, fields = {}) {
    const body = new FormData();
    for (const [k, v] of Object.entries(fields)) {
      for (const item of [].concat(v)) body.append(k, String(item));
    }
    const res = await fetch(`${API}${path}`, { method, body: method === 'DELETE' ? undefined : body });
    if (!res.ok) alert('요청 실패: ' + (await res.text()));
    await load();
    return res.ok;
  }

  async function addCategory() {
    if (!newCategory.trim()) return;
    if (await send('/categories', 'POST', { name: newCategory })) newCategory = '';
  }

  function renameCategory(category) {
    const name = prompt('카테고리 이름', category.name);
    if (name && name.trim() && name !== category.name) send(`/categories/${category.id}`, 'PUT', { name });
  }

  function deleteCategory(category) {
    if (!confirm(`'${category.name}' 카테고리와 속한 영상 ${category.videos.length}개를 삭제하시겠습니까?`)) return;
    send(`/categories/${category.id}`, 'DELETE');
  }

  async function addVideo(category) {
    const draft = drafts[category.id];
    if (!draft?.url?.trim()) return;
    if (await send(`/categories/${category.id}/videos`, 'POST', { url: draft.url, title: draft.title ?? '' })) {
      drafts[category.id] = { url: '', title: '' };
    }
  }

  function deleteVideo(video) {
    if (confirm('이 영상을 삭제하시겠습니까?')) send(`/videos/${video.id}`, 'DELETE');
  }

  // ── 드래그 앤 드롭 순서 변경 ──────────────────────
  // kind: 'category' | 'video'. scope: 영상은 소속 카테고리 id (카테고리 간 이동은 막는다)
  let armed = $state(null); // 핸들을 누르고 있는 항목의 `${kind}:${id}` — 그 행만 draggable
  let dragging = $state(null); // { kind, id, scope }
  let over = $state(null); // { kind, id, after } 드롭 위치 표시

  const key = (kind, id) => `${kind}:${id}`;

  function dragStart(e, kind, id, scope = null) {
    dragging = { kind, id, scope };
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', key(kind, id));
  }

  function dragOver(e, kind, id, scope = null) {
    if (!dragging || dragging.kind !== kind || dragging.scope !== scope) return;
    e.preventDefault();
    const row = e.currentTarget.rows?.[0] ?? e.currentTarget; // 카테고리는 tbody의 머리 행 기준
    const r = row.getBoundingClientRect();
    over = { kind, id, after: e.clientY > r.top + r.height / 2 };
  }

  /** ids에서 movedId를 targetId 앞/뒤로 옮긴 새 배열 */
  function moved(ids, movedId, targetId, after) {
    const rest = ids.filter((i) => i !== movedId);
    rest.splice(rest.indexOf(targetId) + (after ? 1 : 0), 0, movedId);
    return rest;
  }

  function dragEnd() {
    dragging = over = armed = null;
  }

  function dropCategory(e) {
    e.preventDefault();
    if (!dragging || !over || dragging.id === over.id) return dragEnd();
    const ids = moved(categories.map((c) => c.id), dragging.id, over.id, over.after);
    categories = ids.map((id) => categories.find((c) => c.id === id));
    dragEnd();
    send('/categories/reorder', 'POST', { order: ids });
  }

  function dropVideo(e, category) {
    e.preventDefault();
    if (!dragging || !over || dragging.id === over.id) return dragEnd();
    const ids = moved(category.videos.map((v) => v.id), dragging.id, over.id, over.after);
    category.videos = ids.map((id) => category.videos.find((v) => v.id === id));
    dragEnd();
    send(`/categories/${category.id}/videos/reorder`, 'POST', { order: ids });
  }

  /** 핸들에 포커스를 둔 채 ↑/↓ 키로도 순서를 바꿀 수 있게 (드래그를 못 쓰는 경우) */
  function handleKey(e, ids, id, path) {
    const d = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
    const i = ids.indexOf(id);
    if (!d || i + d < 0 || i + d >= ids.length) return;
    e.preventDefault();
    const next = [...ids];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    send(path, 'POST', { order: next });
  }

  $effect(() => {
    load();
  });
</script>

{#snippet handle(kind, id, label, onkeydown)}
  <button
    type="button"
    class="handle"
    aria-label={label}
    title="드래그해서 순서 변경 (↑/↓ 키도 가능)"
    onpointerdown={() => (armed = key(kind, id))}
    onpointerup={() => (armed = null)}
    {onkeydown}
  >
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" />
    </svg>
  </button>
{/snippet}

<svelte:head>
  <title>Contents 관리 - Admin</title>
</svelte:head>

<div class="page">
  <header class="page-header">
    <div class="header-left">
      <a href="/admin" class="back-link">← Admin</a>
      <h1>Contents 관리</h1>
    </div>
    <form class="add-row" onsubmit={(e) => { e.preventDefault(); addCategory(); }}>
      <input type="text" bind:value={newCategory} placeholder="새 카테고리 이름" />
      <Button type="submit">+ 카테고리 추가</Button>
    </form>
  </header>

  <p class="hint">
    왼쪽 ☰ 아이콘을 드래그해서 순서를 바꿉니다. 위에서부터 순서대로 Contents 페이지에 노출되고, 영상이 없는 카테고리는 공개 페이지에 나오지 않습니다.
  </p>

  {#if loading}
    <div class="state-msg">로딩 중...</div>
  {:else if categories.length === 0}
    <div class="state-msg">카테고리가 없습니다. 카테고리를 추가해 주세요.</div>
  {:else}
    <table class="categories" class:dragging-category={dragging?.kind === 'category'}>
      <colgroup><col class="c-handle" /><col /><col class="c-count" /><col class="c-actions" /></colgroup>
      {#each categories as category (category.id)}
        {@const isOpen = !!open[category.id]}
        {@const ck = key('category', category.id)}
        <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
        <tbody
          class:open={isOpen}
          class:drop-before={over?.kind === 'category' && over.id === category.id && !over.after}
          class:drop-after={over?.kind === 'category' && over.id === category.id && over.after}
          class:is-dragged={dragging?.kind === 'category' && dragging.id === category.id}
          draggable={armed === ck}
          ondragstart={(e) => dragStart(e, 'category', category.id)}
          ondragover={(e) => dragOver(e, 'category', category.id)}
          ondrop={dropCategory}
          ondragend={dragEnd}
        >
          <tr class="head">
            <td>
              {@render handle('category', category.id, `${category.name} 순서 변경`, (e) =>
                handleKey(e, categories.map((c) => c.id), category.id, '/categories/reorder'))}
            </td>
            <td>
              <button type="button" class="toggle" aria-expanded={isOpen} onclick={() => (open[category.id] = !isOpen)}>
                <span class="chevron" aria-hidden="true">{isOpen ? '▾' : '▸'}</span>
                <span class="name">{category.name}</span>
              </button>
            </td>
            <td class="muted">영상 {category.videos.length}개</td>
            <td>
              <div class="actions">
                <Button variant="secondary" class="sm" onclick={() => renameCategory(category)}>이름 변경</Button>
                <Button variant="secondary" class="sm danger" onclick={() => deleteCategory(category)}>삭제</Button>
              </div>
            </td>
          </tr>

          {#if isOpen}
            <tr class="detail">
              <td colspan="4">
                {#if category.videos.length === 0}
                  <p class="muted empty-videos">등록된 영상이 없습니다.</p>
                {:else}
                  <div class="video-scroll">
                    <table class="videos">
                      <colgroup><col class="c-handle" /><col class="c-thumb" /><col /><col class="c-del" /></colgroup>
                      <thead>
                        <tr><th></th><th>썸네일</th><th>제목 / 주소</th><th></th></tr>
                      </thead>
                      <tbody>
                        {#each category.videos as video (video.id)}
                          {@const vk = key('video', video.id)}
                          <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
                          <tr
                            class:drop-before={over?.kind === 'video' && over.id === video.id && !over.after}
                            class:drop-after={over?.kind === 'video' && over.id === video.id && over.after}
                            class:is-dragged={dragging?.kind === 'video' && dragging.id === video.id}
                            draggable={armed === vk}
                            ondragstart={(e) => { e.stopPropagation(); dragStart(e, 'video', video.id, category.id); }}
                            ondragover={(e) => dragOver(e, 'video', video.id, category.id)}
                            ondrop={(e) => { e.stopPropagation(); dropVideo(e, category); }}
                            ondragend={dragEnd}
                          >
                            <td>
                              {@render handle('video', video.id, `${video.title || '영상'} 순서 변경`, (e) =>
                                handleKey(e, category.videos.map((v) => v.id), video.id, `/categories/${category.id}/videos/reorder`))}
                            </td>
                            <td>
                              <div class="thumb">
                                <ResponsiveImage src="https://img.youtube.com/vi/{video.youtube_id}/mqdefault.jpg" alt="" sizes="96px" />
                              </div>
                            </td>
                            <td>
                              <div class="info">
                                <span class="title">{video.title || '(제목 없음)'}</span>
                                <a href="https://www.youtube.com/watch?v={video.youtube_id}" target="_blank" rel="noopener noreferrer">youtube.com/watch?v={video.youtube_id}</a>
                              </div>
                            </td>
                            <td><Button variant="secondary" class="sm danger" onclick={() => deleteVideo(video)}>삭제</Button></td>
                          </tr>
                        {/each}
                      </tbody>
                    </table>
                  </div>
                {/if}

                <form class="add-video" onsubmit={(e) => { e.preventDefault(); addVideo(category); }}>
                  <input type="text" placeholder="YouTube 주소" value={drafts[category.id]?.url ?? ''}
                    oninput={(e) => (drafts[category.id] = { ...drafts[category.id], url: e.currentTarget.value })} />
                  <input type="text" placeholder="제목 (비우면 자동)" value={drafts[category.id]?.title ?? ''}
                    oninput={(e) => (drafts[category.id] = { ...drafts[category.id], title: e.currentTarget.value })} />
                  <Button type="submit" variant="secondary" class="sm">영상 추가</Button>
                </form>
              </td>
            </tr>
          {/if}
        </tbody>
      {/each}
    </table>
  {/if}
</div>

<style lang="scss">
  .hint { margin: 0 0 var(--space-3); font-size: 13px; color: var(--color-green-700); }
  .muted { color: var(--color-green-700); font-size: 14px; }
  .state-msg { padding: var(--space-4); text-align: center; color: var(--color-green-700); border: 1px dashed var(--color-border); border-radius: var(--radius); }
  .add-row { display: flex; gap: var(--space-2); align-items: center; input { width: 220px; } }

  table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  .c-handle { width: 44px; }
  .c-count { width: 110px; }
  .c-actions { width: 190px; }
  .c-thumb { width: 120px; }
  .c-del { width: 80px; }

  // admin.css는 셀마다 선을 긋고 행에 hover 배경을 준다. 여기서는 행(카테고리/영상)당 선 한 줄만 둔다.
  .categories, .videos { td, th { border-bottom: none; } }

  .categories {
    // 카테고리를 끌고 있는 동안은 상세를 숨겨 머리 행끼리만 비교하게 한다
    &.dragging-category .detail { display: none; }

    tbody { border-bottom: 1px solid var(--color-green-200); }
    tbody tr:hover { background: none; }
    tbody:not(.open):hover { background: var(--color-green-50); }
  }

  .handle {
    display: grid; place-items: center; width: 32px; height: 32px; padding: 0;
    background: none; border: none; border-radius: var(--radius); color: var(--color-green-700);
    cursor: grab;
    &:hover { background: var(--color-green-100); }
    &:focus-visible { outline: 2px solid var(--color-green-500); outline-offset: 2px; }
    &:active { cursor: grabbing; }
  }

  .actions { display: flex; gap: var(--space-2); justify-content: flex-end; }

  .toggle {
    display: flex; align-items: center; gap: var(--space-2); width: 100%; padding: var(--space-1) 0;
    background: none; border: none; font: inherit; text-align: left; color: inherit; cursor: pointer;
    &:focus-visible { outline: 2px solid var(--color-green-500); outline-offset: 2px; }
    .chevron { width: 1em; color: var(--color-green-700); }
    .name { font-size: 16px; font-weight: 600; }
  }

  .detail > td { padding: 0 var(--space-3) var(--space-3) calc(44px + var(--space-3)); }

  // 영상이 많아지면 이 영역만 스크롤
  .video-scroll {
    max-height: 340px; overflow-y: auto; margin-bottom: var(--space-3);
    border-top: 1px solid var(--color-green-200);
  }
  .videos {
    thead th { position: sticky; top: 0; z-index: 1; background: var(--color-surface); padding-top: var(--space-1); padding-bottom: var(--space-1); }
    tbody tr { border-bottom: 1px solid var(--color-green-200); }
    tbody tr:last-child { border-bottom: none; }
  }
  .empty-videos { margin: 0 0 var(--space-3); padding-top: var(--space-2); }

  .thumb {
    width: 96px; height: 54px; border-radius: var(--radius); overflow: hidden; background: var(--color-green-100);
    :global(img) { width: 100%; height: 100%; object-fit: cover; display: block; }
  }
  .info {
    min-width: 0; display: flex; flex-direction: column; gap: 2px;
    .title { font-size: 14px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    a { font-size: 12px; color: var(--color-green-700); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  }

  .add-video { display: flex; gap: var(--space-2); align-items: center; input:first-child { flex: 2; } input:nth-child(2) { flex: 1; } }

  // 드래그 중: 끌고 있는 항목은 흐리게, 놓을 위치는 굵은 선으로 (표 셀 border 사용)
  .is-dragged { opacity: 0.4; }
  .categories tbody.drop-before > tr:first-child > td,
  .videos tr.drop-before > td { border-top: 3px solid var(--color-green-500); }
  .categories tbody.drop-after > tr:last-child > td,
  .videos tr.drop-after > td { border-bottom: 3px solid var(--color-green-500); }
</style>
