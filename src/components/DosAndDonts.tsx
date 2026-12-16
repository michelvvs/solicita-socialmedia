import { Check, X } from 'lucide-react';
import type { DoDontItem } from '../types/catalog';

interface DosAndDontsProps {
  rules: DoDontItem[];
}

export function DosAndDonts({ rules }: DosAndDontsProps) {
  return (
    <div className="dos-donts-wrapper" aria-label="Regras de uso: Do's e Don'ts">
      <div className="dos-donts-header">
        <div className="dos-donts-col-title do">
          <Check size={14} strokeWidth={2.5} />
          <span>Do — Prática Recomendada</span>
        </div>
        <div className="dos-donts-col-title dont">
          <X size={14} strokeWidth={2.5} />
          <span>Don&apos;t — Evitar</span>
        </div>
      </div>

      {rules.map((rule, index) => (
        <div className="dos-donts-row" key={index}>
          <div className="dos-donts-cell do">
            <Check
              size={15}
              strokeWidth={2.4}
              className="dos-donts-icon"
              style={{ color: 'var(--status-approved-text)' }}
            />
            <span>{rule.doText}</span>
          </div>
          <div className="dos-donts-cell dont">
            <X
              size={15}
              strokeWidth={2.4}
              className="dos-donts-icon"
              style={{ color: 'var(--status-adjust-text)' }}
            />
            <span>{rule.dontText}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
