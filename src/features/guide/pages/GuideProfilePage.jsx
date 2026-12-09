
import { useEffect, useState } from 'react';
import {
    UserRound,
    BriefcaseBusiness,
    Languages,
    MapPin,
    Save,
} from 'lucide-react';

import { useAuth } from '../../../app/contexts/AuthContext.jsx';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';

import ProfileAvatar from '../../profile/components/ProfileAvatar.jsx';
import { getGuides } from '../../guides/services/guidesService.js';
import { guideName } from '../../guides/guideUtils.js';
function GuideProfilePage() {
    const { user, updateProfile } = useAuth();
    const { language } = usePreferences();

    const isArabic = language === 'ar';
    const [availableGuides, setAvailableGuides] = useState([]);
    const [selectedGuideProfileId, setSelectedGuideProfileId] = useState(
        user?.guideProfileId || ''
    );

    useEffect(() => {
        let isMounted = true;

        getGuides().then((data) => {
            if (isMounted) {
                setAvailableGuides(data);
            }
        });

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        setSelectedGuideProfileId(user?.guideProfileId || '');
    }, [user?.guideProfileId]);

    const [image, setImage] = useState(user?.image || null);

    const [formData, setFormData] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        country: user?.country || '',
        bio: user?.bio || '',
        experience: user?.experience || '',
        languages: user?.languages || '',
        governorates: user?.governorates || '',
        price: user?.price || '',
    });

    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setImage(user?.image || null);
    }, [user?.image]);

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    function handleSubmit(event) {
        event.preventDefault();

        if (!formData.name.trim()) {
            setMessage(isArabic ? 'الاسم مطلوب' : 'Name is required.');
            setMessageType('error');
            return;
        }

        setIsSaving(true);

        try {
            updateProfile({
                ...formData,
                image,
                guideProfileId: selectedGuideProfileId,
            });

            setMessage(
                isArabic
                    ? 'تم تحديث بيانات المرشد بنجاح'
                    : 'Guide profile updated successfully.'
            );
            setMessageType('success');
        } catch (error) {
            setMessage(
                error.message ||
                (isArabic ? 'حدث خطأ أثناء الحفظ' : 'Something went wrong.')
            );
            setMessageType('error');
        } finally {
            setIsSaving(false);
        }
    }

    const inputClass =
        'w-full rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-background)] px-4 py-3 text-[var(--wasla-text)] outline-none transition focus:border-[#FF8A32]';

    const labelClass = 'mb-2 block text-sm font-semibold';

    return (
        <div className="mx-auto max-w-5xl space-y-6">

            {/* Page Heading */}
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#FF8A32]/10 p-3 text-[#FF8A32]">
                    <UserRound size={25} />
                </div>

                <div>
                    <h2 className="text-2xl font-bold">
                        {isArabic ? 'الملف الشخصي للمرشد' : 'Guide Profile'}
                    </h2>

                    <p className="text-sm text-[var(--wasla-muted)]">
                        {isArabic
                            ? 'إدارة بياناتك الشخصية والمهنية'
                            : 'Manage your personal and professional information'}
                    </p>
                </div>
            </div>

            {/* Notification */}
            {message && (
                <div
                    role="status"
                    className={`rounded-xl border p-4 text-sm font-medium ${messageType === 'success'
                            ? 'border-green-500/30 bg-green-500/10 text-green-600'
                            : 'border-red-500/30 bg-red-500/10 text-red-600'
                        }`}
                >
                    {message}
                </div>
            )}

            {/* Profile Avatar */}
            <section className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-6">
                <div className="flex flex-col items-center gap-5 sm:flex-row">
                    <ProfileAvatar
                        image={image}
                        name={user?.name}
                        onImageChange={setImage}
                        isArabic={isArabic}
                    />

                    <div className="text-center sm:text-start">
                        <h3 className="text-xl font-bold">
                            {user?.name}
                        </h3>

                        <p className="mt-1 text-sm text-[var(--wasla-muted)]">
                            {user?.email}
                        </p>

                        <span className="mt-3 inline-block rounded-full bg-[#FF8A32]/10 px-4 py-1 text-sm font-semibold text-[#FF8A32]">
                            {isArabic ? 'مرشد سياحي' : 'Tour Guide'}
                        </span>
                    </div>
                </div>
            </section>

            {/* Profile Form */}
            <form
                onSubmit={handleSubmit}
                className="space-y-6 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-6 sm:p-8"
            >
                {/* Personal Information */}
                <section>
                    <h3 className="mb-5 flex items-center gap-2 text-lg font-bold">
                        <UserRound size={20} className="text-[#FF8A32]" />
                        {isArabic ? 'البيانات الشخصية' : 'Personal Information'}
                    </h3>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <label className={labelClass}>
                                {isArabic ? 'الاسم الكامل' : 'Full Name'}
                            </label>

                            <input
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                {isArabic ? 'البريد الإلكتروني' : 'Email'}
                            </label>

                            <input
                                type="email"
                                value={user?.email || ''}
                                className={`${inputClass} cursor-not-allowed opacity-60`}
                                disabled
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                {isArabic ? 'رقم الهاتف' : 'Phone Number'}
                            </label>

                            <input
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder={isArabic ? 'رقم الهاتف' : 'Phone number'}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                {isArabic ? 'الدولة' : 'Country'}
                            </label>

                            <input
                                name="country"
                                value={formData.country}
                                onChange={handleChange}
                                className={inputClass}
                            />
                        </div>
                    </div>
                </section>

                <div className="border-t border-[var(--wasla-border)]" />

                {/* Professional Information */}
                <section>
                    <h3 className="mb-5 flex items-center gap-2 text-lg font-bold">
                        <BriefcaseBusiness size={20} className="text-[#FF8A32]" />
                        {isArabic ? 'البيانات المهنية' : 'Professional Information'}
                    </h3>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <label className={labelClass}>
                                {isArabic ? 'سنوات الخبرة' : 'Years of Experience'}
                            </label>

                            <input
                                name="experience"
                                type="number"
                                min="0"
                                value={formData.experience}
                                onChange={handleChange}
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                {isArabic ? 'سعر الجولة' : 'Tour Price'}
                            </label>

                            <input
                                name="price"
                                type="number"
                                min="0"
                                value={formData.price}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder={isArabic ? 'السعر بالجنيه المصري' : 'Price in EGP'}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                <Languages size={15} className="mr-1 inline" />
                                {isArabic ? 'اللغات التي تتحدثها' : 'Languages'}
                            </label>

                            <input
                                name="languages"
                                value={formData.languages}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder={isArabic ? 'مثال: العربية، الإنجليزية' : 'e.g. Arabic, English'}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                <MapPin size={15} className="mr-1 inline" />
                                {isArabic ? 'المحافظات التي تعمل بها' : 'Governorates'}
                            </label>

                            <input
                                name="governorates"
                                value={formData.governorates}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder={isArabic ? 'مثال: القاهرة، الجيزة' : 'e.g. Cairo, Giza'}
                            />
                        </div>
                    </div>

                    <div className="mb-5">
                        <label className={labelClass}>
                            {isArabic ? 'البروفايل العام الخاص بك' : 'Your Public Guide Profile'}
                        </label>

                        <select
                            value={selectedGuideProfileId}
                            onChange={(event) => setSelectedGuideProfileId(event.target.value)}
                            className={inputClass}
                        >
                            <option value="">
                                {isArabic ? 'اختاري البروفايل الخاص بك' : 'Select your public profile'}
                            </option>

                            {availableGuides.map((guide) => (
                                <option key={guide.id} value={guide.id}>
                                    {guideName(guide, isArabic)} - {guide.id}
                                </option>
                            ))}
                        </select>

                        <p className="mt-2 text-xs text-[var(--wasla-muted)]">
                            {isArabic
                                ? 'اختاري البروفايل الذي تريدين استقبال رسائل السياح من خلاله.'
                                : 'Choose the public profile through which tourists can message you.'}
                        </p>
                    </div>

                    <div className="mt-5">
                        <label className={labelClass}>
                            {isArabic ? 'نبذة مهنية عنك' : 'Professional Bio'}
                        </label>

                        <textarea
                            name="bio"
                            value={formData.bio}
                            onChange={handleChange}
                            rows={5}
                            maxLength={500}
                            className={`${inputClass} resize-none`}
                            placeholder={
                                isArabic
                                    ? 'اكتب نبذة عن خبرتك والجولات التي تقدمها...'
                                    : 'Describe your experience and the tours you offer...'
                            }
                        />

                        <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                            {formData.bio.length}/500
                        </p>
                    </div>
                </section>

                {/* Save Button */}
                <div className="flex justify-end border-t border-[var(--wasla-border)] pt-5">
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="flex items-center gap-2 rounded-xl bg-[#FF8A32] px-6 py-3 font-semibold text-white transition hover:bg-[#e87520] disabled:opacity-60"
                    >
                        <Save size={18} />

                        {isSaving
                            ? isArabic ? 'جارٍ الحفظ...' : 'Saving...'
                            : isArabic ? 'حفظ التغييرات' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default GuideProfilePage;
