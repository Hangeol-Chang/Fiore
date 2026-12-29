import { PIANOLIFE_BACKEND_URL } from '$env/static/public';

const API = PIANOLIFE_BACKEND_URL || 'http://localhost:8000';

export async function load({ fetch }) {
    try {
        const res = await fetch(`${API}/api/contents/`);
        if (res.ok) return { categories: await res.json() };
        console.error('contents API error:', res.status);
    } catch (e) {
        console.error('contents API unreachable:', e);
    }
    return { categories: [] };
}
