<script>
    import { PIANOLIFE_BACKEND_URL } from '$env/static/public';
    import Button from '$lib/components/ui/Button.svelte';
    import TextField from '$lib/components/ui/TextField.svelte';
    import StatusMessage from '$lib/components/ui/StatusMessage.svelte';

    const API = PIANOLIFE_BACKEND_URL || 'http://localhost:8000';
    const empty = { name: '', phone: '', email: '', message: '' };

    let dialog;
    let form = $state({ ...empty });
    let sending = $state(false);
    let result = $state(null); // { kind, message }

    export function open() {
        result = null;
        dialog.showModal();
    }

    async function submit(event) {
        event.preventDefault();
        sending = true;
        result = null;
        try {
            const res = await fetch(`${API}/api/email/sponsorship-inquiry`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });
            if (!res.ok) throw new Error();
            form = { ...empty };
            result = { kind: 'success', message: '문의가 전송되었습니다.' };
        } catch {
            // 입력값은 남겨 두어 다시 보낼 수 있게 한다
            result = { kind: 'error', message: '전송하지 못했습니다. 잠시 후 다시 시도하거나 fioreartnent@gmail.com 으로 문의해 주세요.' };
        } finally {
            sending = false;
        }
    }
</script>

<dialog bind:this={dialog} aria-labelledby="inquiry-title">
    <form onsubmit={submit}>
        <h2 id="inquiry-title">후원 문의</h2>
        <TextField label="성함" bind:value={form.name} required maxlength="50" autocomplete="name" />
        <TextField label="연락처" type="tel" bind:value={form.phone} required maxlength="30" autocomplete="tel" />
        <TextField label="이메일 주소" type="email" bind:value={form.email} required autocomplete="email" />
        <TextField label="문의사항" multiline bind:value={form.message} required maxlength="2000" />
        {#if result}
            <StatusMessage kind={result.kind} message={result.message} />
        {/if}
        <div class="actions">
            <Button variant="secondary" onclick={() => dialog.close()}>닫기</Button>
            <Button type="submit" disabled={sending}>{sending ? '전송 중...' : '전송하기'}</Button>
        </div>
    </form>
</dialog>

<style>
    /* globals.scss resets margin on every element, which would un-center the dialog */
    dialog {
        margin: auto;
        width: min(480px, calc(100vw - 2 * var(--space-3)));
        padding: var(--space-5) var(--space-4);
        border: 1px solid var(--color-border);
        border-radius: var(--radius);
        font-size: 16px;
        text-align: left;
    }
    dialog::backdrop {
        background: color-mix(in srgb, var(--color-on-surface) 60%, transparent);
    }
    form {
        display: flex;
        flex-direction: column;
        gap: var(--space-4);
    }
    /* TextField draws its line only on focus; empty fields need a visible edge in the popup */
    form :global(.control) {
        border-bottom: 1px solid var(--color-green-300);
    }
    h2 {
        margin: 0;
        font-size: 24px;
        font-weight: 200;
    }
    .actions {
        display: flex;
        justify-content: flex-end;
        gap: var(--space-4);
        font-size: 16px;
    }
</style>
