import { useState } from 'react';
import { initials } from '../guideUtils.js';

/**
 * Guide portrait. Falls back to a branded initials tile when the guide has no
 * photo yet or the image fails to load.
 */
function GuidePhoto({ guide, name, className = '' }) {
    const [failed, setFailed] = useState(false);

    if (!guide.imageUrl || failed) {
        return (
            <div
                role="img"
                aria-label={name}
                className={`flex items-center justify-center bg-gradient-to-br from-[var(--wg-teal)] to-[var(--wg-teal-2)] text-[var(--wg-gold)] ${className}`}
            >
                <span className="wg-serif text-5xl font-bold tracking-wide">
                    {initials(guide.nameEn)}
                </span>
            </div>
        );
    }

    return (
        <img
            src={guide.imageUrl}
            alt={name}
            loading="lazy"
            onError={() => setFailed(true)}
            className={`object-cover object-top ${className}`}
        />
    );
}

export default GuidePhoto;
