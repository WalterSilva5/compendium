import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';

/**
 * Tema "Polymarket Desk" para o PrimeNG: substitui o zinc/emerald padrão do
 * Aura por azul-preto e verde de ação, mantendo a mesma estrutura de tokens.
 * O CSS global (styles.scss) complementa os componentes da aplicação.
 */
export const DeskPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#ecfdf3',
      100: '#d1fadf',
      200: '#a6f4c5',
      300: '#6ce9a6',
      400: '#32d583',
      500: '#22c55e',
      600: '#16a34a',
      700: '#15803d',
      800: '#166534',
      900: '#14532d',
      950: '#052e16',
    },
    colorScheme: {
      light: {
        primary: {
          contrastColor: '#04110a',
          hoverColor: '#15803d',
          activeColor: '#166534',
        },
      },
      dark: {
        surface: {
          0: '#ffffff',
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0e1622',
          950: '#070b12',
        },
        primary: {
          color: '#22c55e',
          contrastColor: '#04110a',
          hoverColor: '#16a34a',
          activeColor: '#15803d',
        },
        highlight: {
          background: 'rgba(34, 197, 94, 0.16)',
          focusBackground: 'rgba(34, 197, 94, 0.24)',
          color: '#e6edf7',
          focusColor: '#e6edf7',
        },
        text: {
          color: '#e6edf7',
          hoverColor: '#e6edf7',
          mutedColor: '#8ba0b8',
          hoverMutedColor: '#8ba0b8',
        },
        content: {
          background: '#0e1622',
          hoverBackground: '#121c2b',
          borderColor: '#223047',
          color: '#e6edf7',
          hoverColor: '#e6edf7',
        },
        formField: {
          background: '#0b131f',
          disabledBackground: '#121c2b',
          filledBackground: '#0b131f',
          filledHoverBackground: '#121c2b',
          filledFocusBackground: '#0b131f',
          borderColor: '#223047',
          hoverBorderColor: '#2fce6f',
          focusBorderColor: '#22c55e',
          color: '#e6edf7',
          disabledColor: '#5f728a',
          placeholderColor: '#5f728a',
          floatLabelColor: '#8ba0b8',
          floatLabelFocusColor: '#22c55e',
          floatLabelActiveColor: '#8ba0b8',
          iconColor: '#8ba0b8',
        },
        overlay: {
          select: { background: '#0e1622', borderColor: '#223047', color: '#e6edf7' },
          popover: { background: '#0e1622', borderColor: '#223047', color: '#e6edf7' },
          modal: { background: '#0e1622', borderColor: '#223047', color: '#e6edf7' },
        },
        list: {
          option: {
            focusBackground: '#121c2b',
            selectedBackground: 'rgba(34, 197, 94, 0.16)',
            selectedFocusBackground: 'rgba(34, 197, 94, 0.24)',
            color: '#e6edf7',
            focusColor: '#e6edf7',
            selectedColor: '#86efac',
            selectedFocusColor: '#86efac',
          },
        },
        navigation: {
          item: {
            focusBackground: '#101b2a',
            activeBackground: '#101b2a',
            color: '#9fb0c6',
            focusColor: '#e6edf7',
            activeColor: '#e6edf7',
          },
        },
      },
    },
  },
  components: {
    card: {
      root: { borderRadius: '8px', shadow: 'none' },
      body: { padding: '18px' },
      title: { fontSize: '10.5px', fontWeight: '700' },
    },
    button: {
      root: { borderRadius: '7px', label: { fontWeight: '700' } },
    },
    tag: {
      root: { fontSize: '9px', fontWeight: '800', padding: '2px 7px', borderRadius: '4px' },
    },
    datatable: {
      headerCell: { background: '#0b131f', color: '#8ba0b8', borderColor: '#223047' },
      row: { background: 'transparent', hoverBackground: '#121e2e', color: '#e6edf7' },
      bodyCell: { borderColor: '#1a2638' },
    },
    inputtext: {
      root: {
        background: '#0b131f',
        borderColor: '#223047',
        color: '#e6edf7',
        focusBorderColor: '#22c55e',
        placeholderColor: '#5f728a',
      },
    },
    select: {
      root: {
        background: '#0b131f',
        borderColor: '#223047',
        color: '#e6edf7',
        focusBorderColor: '#22c55e',
      },
      overlay: { background: '#0e1622', borderColor: '#223047', color: '#e6edf7' },
    },
  },
});
