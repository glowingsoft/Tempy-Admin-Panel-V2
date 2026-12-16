import { defaultFont } from 'src/theme/core/typography';

// ----------------------------------------------------------------------

export const STORAGE_KEY = 'app-settings-v3';

export const defaultSettings = {
  colorScheme: 'light',       // 'light' | 'dark'
  direction: 'ltr',           // 'rtl' | 'ltr'
  contrast: 'default',
  navLayout: 'vertical',      // 'vertical' | 'horizontal' | 'mini'
  primaryColor: 'default',    // 'default' | 'cyan' | 'purple' | 'blue' | 'orange' | 'red'
  navColor: 'integrate',
  compactLayout: true,
  fontFamily: defaultFont,    // locked to Inter product-wide
};
