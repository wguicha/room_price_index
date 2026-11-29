import type { ReactNode } from 'react';
import '../../styles/globals.css';

export default function HomeLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="pt-PT">
            <body>{children}</body>
        </html>
    );
}
