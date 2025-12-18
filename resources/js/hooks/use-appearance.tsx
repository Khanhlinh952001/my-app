import { useCallback, useEffect, useState } from 'react';

export type Appearance = 'light' | 'dark' | 'system';

const prefersDark = () => {
    if (typeof window === 'undefined') {
        return false;
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const setCookie = (name: string, value: string, days = 365) => {
    if (typeof document === 'undefined') {
        console.warn('setCookie: document is undefined');
        return;
    }

    const maxAge = days * 24 * 60 * 60;
    const cookieString = `${name}=${value};path=/;max-age=${maxAge};SameSite=Lax`;
    
    console.log(`Setting cookie: ${cookieString}`);
    document.cookie = cookieString;
    
    // Verify cookie was set immediately
    const cookieValue = document.cookie
        .split('; ')
        .find(row => row.startsWith(`${name}=`))
        ?.split('=')[1];
    
    if (cookieValue !== value) {
        console.error(`Failed to set cookie ${name}. Expected: ${value}, Got: ${cookieValue}`);
        console.log('All cookies:', document.cookie);
    } else {
        console.log(`Cookie ${name} set successfully: ${cookieValue}`);
    }
    
    // Check again after a short delay to see if it persists
    setTimeout(() => {
        const cookieValueAfter = document.cookie
            .split('; ')
            .find(row => row.startsWith(`${name}=`))
            ?.split('=')[1];
        
        if (cookieValueAfter !== value) {
            console.error(`Cookie ${name} was deleted or changed after ${name}ms. Expected: ${value}, Got: ${cookieValueAfter}`);
        } else {
            console.log(`Cookie ${name} still exists after delay: ${cookieValueAfter}`);
        }
    }, 100);
};

const applyTheme = (appearance: Appearance) => {
    const isDark =
        appearance === 'dark' || (appearance === 'system' && prefersDark());

    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
};

const mediaQuery = () => {
    if (typeof window === 'undefined') {
        return null;
    }

    return window.matchMedia('(prefers-color-scheme: dark)');
};

const handleSystemThemeChange = () => {
    const currentAppearance = localStorage.getItem('appearance') as Appearance;
    applyTheme(currentAppearance || 'system');
};

export function initializeTheme() {
    // Ensure document is ready
    if (typeof document === 'undefined') {
        return;
    }

    // Ensure we have a value, default to 'system' if not set
    const savedAppearance =
        (localStorage.getItem('appearance') as Appearance) || 'system';

    // If localStorage doesn't have a value, set it to 'system'
    if (!localStorage.getItem('appearance')) {
        localStorage.setItem('appearance', savedAppearance);
    }

    // Store in cookie for SSR - ensure cookie is always set
    // Since this is called from setup() callback, DOM should be ready
    setCookie('appearance', savedAppearance);

    applyTheme(savedAppearance);

    // Add the event listener for system theme changes...
    mediaQuery()?.addEventListener('change', handleSystemThemeChange);
}

export function useAppearance() {
    const [appearance, setAppearance] = useState<Appearance>('system');

    const updateAppearance = useCallback((mode: Appearance) => {
        setAppearance(mode);

        // Store in localStorage for client-side persistence...
        localStorage.setItem('appearance', mode);

        // Store in cookie for SSR...
        setCookie('appearance', mode);

        applyTheme(mode);
    }, []);

    useEffect(() => {
        const savedAppearance = localStorage.getItem(
            'appearance',
        ) as Appearance | null;

        // eslint-disable-next-line react-hooks/set-state-in-effect
        updateAppearance(savedAppearance || 'system');

        return () =>
            mediaQuery()?.removeEventListener(
                'change',
                handleSystemThemeChange,
            );
    }, [updateAppearance]);

    return { appearance, updateAppearance } as const;
}
