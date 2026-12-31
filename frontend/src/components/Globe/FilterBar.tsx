/**
 * FilterBar — horizontal sticky technique-filter pill row.
 */
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useThemeStyles } from '../../hooks/useThemeStyles';

const TECHNIQUES = ['all', 'box', '4-7-8', 'wim-hof', 'coherent', 'belly', 'alternate', 'other'];

const PIN_COLORS: Record<string, string> = {
  'box':       '#3A82F7',
  '4-7-8':     '#7AC4FF',
  'wim-hof':   '#FF9A5C',
  'coherent':  '#4AE8A0',
  'belly':     '#FFD97D',
  'alternate': '#C084FC',
  'other':     '#94A3B8',
};

interface Props {
  active:   string;
  onChange: (v: string) => void;
}

export default function FilterBar({ active, onChange }: Props) {
  const ts = useThemeStyles();
  const { t } = useTranslation();
  return (
    <div
      style={{
        display:        'flex',
        gap:            6,
        overflowX:      'auto',
        padding:        '0 4px',
        scrollbarWidth: 'none',
      }}
    >
      {TECHNIQUES.map(id => {
        const isActive = active === id;
        // 'All' follows the theme accent; techniques keep their brand colors
        const color    = PIN_COLORS[id] ?? ts.accent;
        return (
          <motion.button
            key={id}
            whileTap={{ scale: 0.94 }}
            onClick={() => onChange(id)}
            style={{
              flexShrink:      0,
              padding:         '5px 13px',
              borderRadius:    20,
              border:          `1px solid ${isActive ? color : ts.border}`,
              background:      isActive ? `${color}22` : ts.cardBg,
              color:           isActive ? color : ts.textMuted,
              fontSize:        12,
              fontWeight:      isActive ? 600 : 400,
              cursor:          'pointer',
              transition:      'all 0.18s',
              whiteSpace:      'nowrap',
              letterSpacing:   '0.02em',
            }}
          >
            {id === '4-7-8' ? id : t(`globe.filters.${id}`)}
          </motion.button>
        );
      })}
    </div>
  );
}
