/** Decorative Egypt skyline (pyramids, dome and minarets) for hero banners. */
function Skyline({ className = '' }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 800 220"
            preserveAspectRatio="xMaxYMax meet"
            className={className}
            fill="currentColor"
        >
            <polygon points="40,220 190,60 340,220" opacity="0.55" />
            <polygon points="250,220 400,95 550,220" opacity="0.4" />
            <rect x="560" y="150" width="190" height="70" opacity="0.5" />
            <path d="M590 150 a45 45 0 0 1 90 0z" opacity="0.5" />
            <rect x="574" y="70" width="10" height="150" opacity="0.5" />
            <polygon points="572,70 579,48 586,70" opacity="0.5" />
            <rect x="706" y="85" width="10" height="135" opacity="0.5" />
            <polygon points="704,85 711,63 718,85" opacity="0.5" />
            <rect x="630" y="92" width="6" height="18" opacity="0.5" />
        </svg>
    );
}

export default Skyline;