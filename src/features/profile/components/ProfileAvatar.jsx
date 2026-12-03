
import { Camera, UserRound } from 'lucide-react';

function ProfileAvatar({ image, name, onImageChange, isArabic }) {

    async function handleFileChange(event) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert(isArabic ? 'اختاري صورة صحيحة' : 'Please select a valid image.');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert(
                isArabic
                    ? 'حجم الصورة الأصلية يجب ألا يتجاوز 5 ميجابايت'
                    : 'Original image must not exceed 5 MB.'
            );
            return;
        }

        try {
            const compressedImage = await new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.onload = () => {
                    const img = new Image();

                    img.onload = () => {
                        const canvas = document.createElement('canvas');
                        const maxSize = 400;

                        const scale = Math.min(
                            1,
                            maxSize / Math.max(img.width, img.height)
                        );

                        canvas.width = Math.round(img.width * scale);
                        canvas.height = Math.round(img.height * scale);

                        const context = canvas.getContext('2d');
                        context.drawImage(
                            img,
                            0,
                            0,
                            canvas.width,
                            canvas.height
                        );

                        resolve(canvas.toDataURL('image/jpeg', 0.6));
                    };

                    img.onerror = reject;
                    img.src = reader.result;
                };

                reader.onerror = reject;
                reader.readAsDataURL(file);
            });

            onImageChange(compressedImage);
        } catch {
            alert(
                isArabic
                    ? 'تعذر معالجة الصورة'
                    : 'Could not process the image.'
            );
        } finally {
            event.target.value = '';
        }
    }


    return (
        <div className="flex flex-col items-center gap-4">
            <div className="relative">
                <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-[#FF8A32]/20 bg-[var(--wasla-background)]">
                    {image ? (
                        <img
                            src={image}
                            alt={name || 'Profile'}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <UserRound
                            size={56}
                            className="text-[var(--wasla-muted)]"
                        />
                    )}
                </div>

                <label
                    htmlFor="profile-avatar-input"
                    className="absolute bottom-1 right-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#FF8A32] text-white shadow-lg transition hover:bg-[#e87520]"
                    title={isArabic ? 'تغيير الصورة' : 'Change photo'}
                >
                    <Camera size={19} />
                </label>

                <input
                    id="profile-avatar-input"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                />
            </div>

            <p className="text-sm text-[var(--wasla-muted)]">
                {isArabic
                    ? 'الصورة الشخصية (حتى 2 ميجابايت)'
                    : 'Profile photo (up to 2 MB)'}
            </p>
        </div>
    );
}

export default ProfileAvatar;
