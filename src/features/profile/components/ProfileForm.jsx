
import { useState } from 'react';
import { Save } from 'lucide-react';

function ProfileForm({ user, onSave, isArabic }) {
    const [formData, setFormData] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        country: user?.country || '',
        bio: user?.bio || '',
    });

    const [isSaving, setIsSaving] = useState(false);

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (!formData.name.trim()) {
            alert(isArabic ? 'الاسم مطلوب' : 'Name is required.');
            return;
        }

        setIsSaving(true);

        try {
            await onSave(formData);
        } finally {
            setIsSaving(false);
        }
    }

    const inputClass =
        'w-full rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-background)] px-4 py-3 text-[var(--wasla-text)] outline-none transition focus:border-[#FF8A32]';

    const labelClass = 'mb-2 block text-sm font-semibold';

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <label className={labelClass} htmlFor="profile-name">
                    {isArabic ? 'الاسم الكامل' : 'Full Name'}
                </label>
                <input
                    id="profile-name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={inputClass}
                    required
                />
            </div>

            <div>
                <label className={labelClass} htmlFor="profile-email">
                    {isArabic ? 'البريد الإلكتروني' : 'Email Address'}
                </label>
                <input
                    id="profile-email"
                    type="email"
                    value={user?.email || ''}
                    className={`${inputClass} cursor-not-allowed opacity-60`}
                    disabled
                />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label className={labelClass} htmlFor="profile-phone">
                        {isArabic ? 'رقم الهاتف' : 'Phone Number'}
                    </label>
                    <input
                        id="profile-phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder={isArabic ? 'رقم الهاتف' : 'Phone number'}
                    />
                </div>

                <div>
                    <label className={labelClass} htmlFor="profile-country">
                        {isArabic ? 'الدولة' : 'Country'}
                    </label>
                    <input
                        id="profile-country"
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder={isArabic ? 'الدولة' : 'Country'}
                    />
                </div>
            </div>

            <div>
                <label className={labelClass} htmlFor="profile-bio">
                    {isArabic ? 'نبذة عني' : 'About Me'}
                </label>
                <textarea
                    id="profile-bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows={4}
                    maxLength={500}
                    className={`${inputClass} resize-none`}
                    placeholder={
                        isArabic
                            ? 'اكتب نبذة قصيرة عن نفسك...'
                            : 'Write a short introduction about yourself...'
                    }
                />
                <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                    {formData.bio.length}/500
                </p>
            </div>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={isSaving}
                    className="flex items-center gap-2 rounded-xl bg-[#FF8A32] px-6 py-3 font-semibold text-white transition hover:bg-[#e87520] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <Save size={18} />
                    {isSaving
                        ? isArabic ? 'جارٍ الحفظ...' : 'Saving...'
                        : isArabic ? 'حفظ التغييرات' : 'Save Changes'}
                </button>
            </div>
        </form>
    );
}

export default ProfileForm;
