import styles from './Site.module.css';

interface Props {
    contact: string;
    disclaimer?: string;
}

export default function SiteFooter({ contact, disclaimer }: Props) {
    return (
        <footer className={styles.footer}>
            {disclaimer && <p className={styles.disclaimer}>{disclaimer}</p>}
            <p>
                {contact}:{' '}
                <a href="https://williamgdev.com" target="_blank" rel="noopener noreferrer">
                    williamgdev.com
                </a>
            </p>
        </footer>
    );
}
