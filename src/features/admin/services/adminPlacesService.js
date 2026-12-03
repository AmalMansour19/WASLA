
import initialPlaces from "../../../data/all-places.json";

const STORAGE_KEY = "wasla_admin_places";

// Get all places from localStorage or the original JSON file
export function getAdminPlaces() {
    try {
        const savedPlaces = localStorage.getItem(STORAGE_KEY);

        if (savedPlaces) {
            const parsedPlaces = JSON.parse(savedPlaces);

            if (Array.isArray(parsedPlaces)) {
                return parsedPlaces;
            }
        }
    } catch (error) {
        console.error("Failed to load admin places:", error);
    }

    return initialPlaces.map((place) => ({
        ...place,
        reviewStatus: place.reviewStatus || "not-reviewed",
    }));
}

// Save all places
export function saveAdminPlaces(places) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(places));
        return true;
    } catch (error) {
        console.error("Failed to save admin places:", error);
        return false;
    }
}

// Add a new place
export function addAdminPlace(place) {
    const places = getAdminPlaces();

    const newPlace = {
        ...place,
        id: `place-${Date.now()}`,
        reviewStatus: place.reviewStatus || "needs-review",
    };

    const updatedPlaces = [newPlace, ...places];

    if (!saveAdminPlaces(updatedPlaces)) {
        return null;
    }

    return newPlace;
}

// Update an existing place
export function updateAdminPlace(id, updates) {
    const places = getAdminPlaces();

    const updatedPlaces = places.map((place) =>
        place.id === id
            ? { ...place, ...updates, id: place.id }
            : place
    );

    const saved = saveAdminPlaces(updatedPlaces);

    return saved
        ? updatedPlaces.find((place) => place.id === id)
        : null;
}

// Delete a place
export function deleteAdminPlace(id) {
    const places = getAdminPlaces();

    const updatedPlaces = places.filter((place) => place.id !== id);

    return saveAdminPlaces(updatedPlaces);
}
