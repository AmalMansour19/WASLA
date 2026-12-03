
export const categoryTranslations = {
    archaeological_site: {
        en: "Archaeological Site",
        ar: "موقع أثري",
    },
    castle: {
        en: "Castle",
        ar: "قلعة",
    },
    cultural: {
        en: "Cultural",
        ar: "ثقافي",
    },
    cultural_center: {
        en: "Cultural Center",
        ar: "مركز ثقافي",
    },
    cultural_venue: {
        en: "Cultural Venue",
        ar: "منشأة ثقافية",
    },
    historic_fort: {
        en: "Historic Fort",
        ar: "حصن تاريخي",
    },
    historic_fortress: {
        en: "Historic Fortress",
        ar: "قلعة تاريخية",
    },
    historic_gate: {
        en: "Historic Gate",
        ar: "بوابة تاريخية",
    },
    historic_house: {
        en: "Historic House",
        ar: "منزل تاريخي",
    },
    historic_mill: {
        en: "Historic Mill",
        ar: "طاحونة تاريخية",
    },
    historic_monument: {
        en: "Historic Monument",
        ar: "أثر تاريخي",
    },
    historic_street: {
        en: "Historic Street",
        ar: "شارع تاريخي",
    },
    historical: {
        en: "Historical",
        ar: "تاريخي",
    },
    island: {
        en: "Island",
        ar: "جزيرة",
    },
    landmark: {
        en: "Landmark",
        ar: "معلم بارز",
    },
    lighthouse: {
        en: "Lighthouse",
        ar: "منارة",
    },
    marina: {
        en: "Marina",
        ar: "مرسى بحري",
    },
    monument: {
        en: "Monument",
        ar: "نصب تذكاري",
    },
    museum: {
        en: "Museum",
        ar: "متحف",
    },
    natural_lakes: {
        en: "Natural Lakes",
        ar: "بحيرات طبيعية",
    },
    natural_landmark: {
        en: "Natural Landmark",
        ar: "معلم طبيعي",
    },
    palace: {
        en: "Palace",
        ar: "قصر",
    },
    religious: {
        en: "Religious",
        ar: "ديني",
    },
    religious_heritage: {
        en: "Religious Heritage",
        ar: "تراث ديني",
    },
    royal_necropolis: {
        en: "Royal Necropolis",
        ar: "جبانة ملكية",
    },
    temple: {
        en: "Temple",
        ar: "معبد",
    },
    waterfront: {
        en: "Waterfront",
        ar: "واجهة مائية",
    },
};

export const getCategoryLabel = (category, language) => {
    if (!category) return "";

    const key = String(category).trim().toLowerCase();

    return (
        categoryTranslations[key]?.[language] ||
        categoryTranslations[key]?.en ||
        key.replaceAll("_", " ")
    );
};
