import guidesData from '../../../data/guides.json';

// Small delay to behave like a real API call (loading states work the same
// way once this is replaced with axios + a backend).
const FAKE_LATENCY_MS = 250;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getGuides() {
    await wait(FAKE_LATENCY_MS);
    return guidesData;
}

export async function getGuideById(id) {
    await wait(FAKE_LATENCY_MS);
    if (id == null) return null;
    return guidesData.find((g) => String(g.id) === String(id)) ?? null;
}