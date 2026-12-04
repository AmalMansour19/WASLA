
import { packages as initialPackages } from "../../packages/packagesShared.jsx";

const STORAGE_KEY = "wasla_admin_packages";

export function getAdminPackages() {
    try {
        const savedPackages = localStorage.getItem(STORAGE_KEY);

        if (savedPackages) {
            const parsedPackages = JSON.parse(savedPackages);

            if (Array.isArray(parsedPackages)) {
                return parsedPackages;
            }
        }
    } catch (error) {
        console.error("Failed to load admin packages:", error);
    }

    return initialPackages;
}

export function saveAdminPackages(packages) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(packages));
        return true;
    } catch (error) {
        console.error("Failed to save admin packages:", error);
        return false;
    }
}

export function addAdminPackage(packageData) {
    const packages = getAdminPackages();

    const newPackage = {
        ...packageData,
        id: `package-${Date.now()}`,
        rating: 0,
        reviews: 0,
        popular: false,
    };

    const updatedPackages = [newPackage, ...packages];

    if (!saveAdminPackages(updatedPackages)) {
        return null;
    }

    return newPackage;
}

export function updateAdminPackage(id, updates) {
    const packages = getAdminPackages();

    const updatedPackages = packages.map((item) =>
        String(item.id) === String(id)
            ? { ...item, ...updates, id: item.id }
            : item
    );

    const saved = saveAdminPackages(updatedPackages);

    return saved
        ? updatedPackages.find((item) => String(item.id) === String(id))
        : null;
}

export function deleteAdminPackage(id) {
    const packages = getAdminPackages();

    const updatedPackages = packages.filter(
        (item) => String(item.id) !== String(id)
    );

    return saveAdminPackages(updatedPackages);
}
