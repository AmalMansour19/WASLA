
import mockUsers from '../data/mockUsers.js';

const USERS_KEY = 'wasla_users';
const CURRENT_USER_KEY = 'wasla_current_user';
const PASSWORD_OVERRIDES_KEY = 'wasla_password_overrides';
const PROFILE_OVERRIDES_KEY = 'wasla_profile_overrides';


// Get all registered users

function getAllUsers() {
    try {
        const savedUsers = JSON.parse(
            localStorage.getItem(USERS_KEY) || '[]'
        );

        const passwordOverrides = JSON.parse(
            localStorage.getItem(PASSWORD_OVERRIDES_KEY) || '{}'
        );

        const profileOverrides = JSON.parse(
            localStorage.getItem(PROFILE_OVERRIDES_KEY) || '{}'
        );

        const users = [
            ...mockUsers,
            ...(Array.isArray(savedUsers) ? savedUsers : []),
        ];

        return users.map((user) => ({
            ...user,
            ...profileOverrides[user.id],
            password:
                passwordOverrides[user.email.toLowerCase()] ??
                user.password,
        }));
    } catch {
        return [...mockUsers];
    }
}

// Get safe user data for the admin dashboard
export function getAdminUsers() {
    return getAllUsers().map(({ password, ...user }) => user);
}
// Get a user's public profile by ID
export function getUserById(userId) {
    if (!userId) return null;

    const user = getAllUsers().find(
        (item) => item.id === userId
    );

    if (!user) return null;

    const { password, ...safeUser } = user;

    return safeUser;
}

// Find the guide account linked to a public guide profile
export function getGuideAccountByProfileId(guideProfileId) {
    if (!guideProfileId) return null;

    const guide = getAllUsers().find(
        (user) =>
            user.role === 'guide' &&
            String(user.guideProfileId) === String(guideProfileId)
    );

    if (!guide) return null;

    return {
        id: guide.id,
        name: guide.name,
        image: guide.image || null,
    };
}

// Save a user without exposing the password
function sanitizeUser(user) {
    const { password, ...safeUser } = user;
    return safeUser;
}

// Login
export function login(email, password) {
    const normalizedEmail = email.trim().toLowerCase();

    const user = getAllUsers().find(
        (item) =>
            item.email.toLowerCase() === normalizedEmail &&
            item.password === password
    );

    if (!user) {
        throw new Error('Invalid email or password.');
    }

    const safeUser = sanitizeUser(user);

    localStorage.setItem(
        CURRENT_USER_KEY,
        JSON.stringify(safeUser)
    );

    return safeUser;
}

// Signup
export function signup(userData) {
    const users = getAllUsers();

    const normalizedEmail = userData.email.trim().toLowerCase();

    const emailExists = users.some(
        (user) => user.email.toLowerCase() === normalizedEmail
    );

    if (emailExists) {
        throw new Error('Email is already registered.');
    }

    if (!['tourist', 'guide'].includes(userData.role)) {
        throw new Error('Invalid account type.');
    }

    const newUser = {
        id: `user-${Date.now()}`,
        name: userData.name.trim(),
        email: normalizedEmail,
        password: userData.password,
        role: userData.role,
        image: null,
    };

    const savedUsers = JSON.parse(
        localStorage.getItem(USERS_KEY) || '[]'
    );

    savedUsers.push(newUser);

    localStorage.setItem(
        USERS_KEY,
        JSON.stringify(savedUsers)
    );

    const safeUser = sanitizeUser(newUser);

    localStorage.setItem(
        CURRENT_USER_KEY,
        JSON.stringify(safeUser)
    );

    return safeUser;
}

// Check whether an account exists
export function requestPasswordReset(email) {
    const normalizedEmail = email.trim().toLowerCase();

    const user = getAllUsers().find(
        (item) => item.email.toLowerCase() === normalizedEmail
    );

    if (!user) {
        throw new Error('No account found with this email.');
    }

    return normalizedEmail;
}

// Reset password
export function resetPassword(email, newPassword) {
    const normalizedEmail = email.trim().toLowerCase();

    const user = getAllUsers().find(
        (item) => item.email.toLowerCase() === normalizedEmail
    );

    if (!user) {
        throw new Error('Account not found.');
    }

    const passwordOverrides = JSON.parse(
        localStorage.getItem(PASSWORD_OVERRIDES_KEY) || '{}'
    );

    passwordOverrides[normalizedEmail] = newPassword;

    localStorage.setItem(
        PASSWORD_OVERRIDES_KEY,
        JSON.stringify(passwordOverrides)
    );

    return true;
}

// Get current logged-in user
export function getCurrentUser() {
    try {
        const user = JSON.parse(
            localStorage.getItem(CURRENT_USER_KEY)
        );

        return user || null;
    } catch {
        return null;
    }
}


// Update current user's profile
export function updateProfile(userId, profileData) {
    const users = getAllUsers();

    const user = users.find((item) => item.id === userId);

    if (!user) {
        throw new Error('User not found.');
    }

    const allowedFields = [
        'name',
        'phone',
        'country',
        'bio',
        'image',
        'experience',
        'languages',
        'governorates',
        'price',
        ...(user.role === 'guide' ? ['guideProfileId'] : []),
    ];
    const updatedFields = {};

    allowedFields.forEach((field) => {
        if (profileData[field] !== undefined) {
            updatedFields[field] =
                field === 'name'
                    ? profileData[field].trim()
                    : profileData[field];
        }
    });

    if (
        updatedFields.name !== undefined &&
        !updatedFields.name
    ) {
        throw new Error('Name is required.');
    }

    const updatedUser = {
        ...user,
        ...updatedFields,
    };

    const profileOverrides = JSON.parse(
        localStorage.getItem(PROFILE_OVERRIDES_KEY) || '{}'
    );

    profileOverrides[userId] = {
        ...profileOverrides[userId],
        ...updatedFields,
    };

    localStorage.setItem(
        PROFILE_OVERRIDES_KEY,
        JSON.stringify(profileOverrides)
    );

    const safeUser = sanitizeUser(updatedUser);

    localStorage.setItem(
        CURRENT_USER_KEY,
        JSON.stringify(safeUser)
    );

    return safeUser;
}


// Logout
export function logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
}
