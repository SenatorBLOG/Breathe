import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useThemeStyles } from '../../hooks/useThemeStyles';
import { PATTERNS, type TechniqueId } from '../../utils/techniques';

/** Opens the player with this technique already set. */
export default function StartTechnique({ id, children, quiet = false }: {
  id: TechniqueId; children: React.ReactNode; quiet?: boolean;
}) {
  const ts = useThemeStyles();
  const { t } = useTranslation();
  return (
    <Link
      to="/breathing"
      state={{ coachPreset: PATTERNS[id], coachPresetName: t(`progressPage.technique.${id}`) }}
      className="inline-flex items-center justify-center px-6 py-3 rounded-full t-body font-medium text-center transition-transform active:scale-95"
      style={quiet
        ? { color: ts.textPrimary, border: `1px solid ${ts.borderHover}` }
        : { color: '#fff', background: ts.btnGradient }}
    >
      {children}
    </Link>
  );
}
