'use client';

interface SovietBadgeProps {
    compact?: boolean;
    label?: string;
}

export default function SovietBadge({ compact = false, label = 'Campanha URSS' }: SovietBadgeProps) {
    return (
        <span
            title="Ocupação especial exclusiva da Campanha Soviética (NKVD / URSS)"
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: compact ? '3px' : '5px',
                background: '#991b1b',
                color: '#fde68a',
                border: '1px solid #7f1d1d',
                padding: compact ? '1px 6px' : '2px 8px',
                fontSize: compact ? '10px' : '11px',
                fontWeight: 700,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
                verticalAlign: 'middle'
            }}
        >
            <span
                aria-hidden="true"
                style={{
                    fontFamily: '"Segoe UI Symbol", "Noto Sans Symbols", "Arial Unicode MS", serif',
                    fontSize: compact ? '12px' : '13px',
                    lineHeight: 1,
                    color: '#fcd34d'
                }}
            >
                {'\u262D\uFE0E'}
            </span>
            {label && <span>{label}</span>}
        </span>
    );
}
