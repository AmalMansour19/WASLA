
import { useEffect, useState } from 'react';
import {
    UserRound,
    CheckCircle,
    AlertCircle,
    X,
} from 'lucide-react';

import { useAuth } from '../../../app/contexts/AuthContext.jsx';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';

import ProfileAvatar from '../components/ProfileAvatar.jsx';
import ProfileForm from '../components/ProfileForm.jsx';

function TouristProfilePage() {
    const { user, updateProfile } = useAuth();
    const { language } = usePreferences();

    const isArabic = language === 'ar';

    const [image, setImage] = useState(user?.image || null);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    // Sync profile image with current user
    useEffect(() => {
        setImage(user?.image || null);
    }, [user?.image]);

    // Automatically hide notifications
    useEffect(() => {
        if (!message) return;

        const timer = setTimeout(() => {
            setMessage('');
            setMessageType('');
        }, 4000);

        return () => clearTimeout(timer);
    }, [message]);

    // Handle selected and compressed image
    function handleImageChange(compressedImage) {
        setImage(compressedImage);

        setMessage(
            isArabic
                ? 'تم اختيار الصورة بنجاح، اضغطي حفظ التغييرات لتأكيدها'
                : 'Image selected successfully. Save changes to confirm.'
        );

        setMessageType('success');
    }

    // Save profile changes
    function handleSave(profileData) {
        try {
            updateProfile({
                ...profileData,
                image,
            });

            setMessage(
                isArabic
                    ? 'تم تحديث بياناتك بنجاح'
                    : 'Your profile has been updated successfully.'
            );

            setMessageType('success');
        } catch (error) {
            setMessage(
                error.message ||
                (isArabic
                    ? 'حدث خطأ أثناء الحفظ'
                    : 'Something went wrong.')
            );

            setMessageType('error');
        }
    }

    function closeMessage() {
        setMessage('');
        setMessageType('');
    }

    return (
        <div className="mx-auto max-w-5xl space-y-6">

            {/* Page Heading */}
            <div>
                <div className="mb-2 flex items-center gap-3">
                    <div className="rounded-xl bg-[#FF8A32]/10 p-3 text-[#FF8A32]">
                        <UserRound size={25} />
                    </div>

                    <div>
                        <h2 className="text-2xl font-bold">
                            {isArabic ? 'ملفي الشخصي' : 'My Profile'}
                        </h2>

                        <p className="text-sm text-[var(--wasla-muted)]">
                            {isArabic
                                ? 'إدارة وتحديث بياناتك الشخصية'
                                : 'Manage and update your personal information'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Notification */}
            {message && (
                <div
                    role="status"
                    aria-live="polite"
                    className={`flex items-center gap-3 rounded-xl border p-4 shadow-sm ${messageType === 'success'
                            ? 'border-green-500/30 bg-green-500/10 text-green-600'
                            : 'border-red-500/30 bg-red-500/10 text-red-600'
                        }`}
                >
                    {messageType === 'success' ? (
                        <CheckCircle size={21} className="shrink-0" />
                    ) : (
                        <AlertCircle size={21} className="shrink-0" />
                    )}

                    <p className="flex-1 text-sm font-medium">
                        {message}
                    </p>

                    <button
                        type="button"
                        onClick={closeMessage}
                        className="rounded-lg p-1 transition hover:bg-black/5"
                        aria-label={
                            isArabic ? 'إغلاق الإشعار' : 'Close notification'
                        }
                    >
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* Profile Content */}
            <div className="grid gap-6 lg:grid-cols-[280px_1fr]">

                {/* Profile Card */}
                <section className="h-fit rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-6">

                    <ProfileAvatar
                        image={image}
                        name={user?.name}
                        onImageChange={handleImageChange}
                        isArabic={isArabic}
                    />

                    <div className="mt-5 text-center">
                        <h3 className="text-lg font-bold">
                            {user?.name}
                        </h3>

                        <p className="mt-1 break-all text-sm text-[var(--wasla-muted)]">
                            {user?.email}
                        </p>

                        <span className="mt-3 inline-block rounded-full bg-[#FF8A32]/10 px-4 py-1 text-sm font-semibold text-[#FF8A32]">
                            {isArabic ? 'سائح' : 'Tourist'}
                        </span>
                    </div>
                </section>

                {/* Personal Information */}
                <section className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-6 sm:p-8">

                    <h3 className="mb-6 text-lg font-bold">
                        {isArabic
                            ? 'المعلومات الشخصية'
                            : 'Personal Information'}
                    </h3>

                    <ProfileForm
                        user={user}
                        onSave={handleSave}
                        isArabic={isArabic}
                    />
                </section>
            </div>
        </div>
    );
}

export default TouristProfilePage;
