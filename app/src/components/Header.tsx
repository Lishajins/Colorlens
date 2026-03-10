/**
 * components/Header.tsx
 *
 * Brand header with the ColorLens logo and tagline.
 * Typography: Playfair Display Bold 48px (mobile: 36px).
 * Color: #1A1A2E (text-primary).
 *
 * Reference: 04_Frontend_Guidelines.pdf — Typography, Section 1
 */

const Header = () => {
    return (
        <header className="text-center py-8 px-4">
            <h1 className="font-playfair font-bold text-text-primary leading-tight" style={{ fontSize: 'clamp(32px, 6vw, 48px)' }}>
                ColorLens
            </h1>
            <p className="font-dm-sans text-text-secondary mt-2" style={{ fontSize: '15px', lineHeight: '1.6' }}>
                Identify any color from any image — instantly.
            </p>
        </header>
    );
};

export default Header;
