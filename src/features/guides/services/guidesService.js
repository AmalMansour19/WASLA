
import guidesData from "../../../data/guides/guides.json";

// Simulate API network delay
const delay = (ms = 400) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Get registered guide from localStorage
function getRegisteredGuide() {
  try {
    const currentUser = JSON.parse(
      localStorage.getItem("wasla_current_user") || "null"
    );

    if (!currentUser || currentUser.role !== "guide") {
      return null;
    }

    return {
      id: currentUser.id,
      nameAr: currentUser.name,
      nameEn: currentUser.name,
      governorate: currentUser.governorates || currentUser.country || "",
      languages: currentUser.languages
        ? currentUser.languages.split(",").map((item) => item.trim())
        : [],
      rating: 0,
      pricePerDay: Number(currentUser.price) || 0,
      experienceYears: Number(currentUser.experience) || 0,
      imageUrl: currentUser.image || "",
      bioAr: currentUser.bio || "",
      bioEn: currentUser.bio || "",
      isRegisteredGuide: true,
    };
  } catch {
    return null;
  }
}

// Combine mock guides with registered guide
function getAllGuides() {
  const registeredGuide = getRegisteredGuide();

  if (!registeredGuide) {
    return guidesData;
  }

  const otherGuides = guidesData.filter(
    (guide) => guide.id !== registeredGuide.id
  );

  return [registeredGuide, ...otherGuides];
}

// GET /guides
export async function getGuides() {
  await delay();
  return getAllGuides();
}

// GET /guides/:id
export async function getGuideById(id) {
  await delay();

  return (
    getAllGuides().find((guide) => String(guide.id) === String(id)) ??
    null
  );
}
