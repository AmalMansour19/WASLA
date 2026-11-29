import guidesData from "../../../data/guides/guides.json";

// بيحاكي وقت الشبكة زي أي API حقيقي
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

// GET /guides  -> كل المرشدين
export async function getGuides() {
  await delay();
  return guidesData;
}

// GET /guides/:id  -> مرشد واحد (أو null لو مش موجود)
export async function getGuideById(id) {
  await delay();
  return guidesData.find((guide) => guide.id === id) ?? null;
}
