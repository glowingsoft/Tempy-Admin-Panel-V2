import { CLIENT_FONT_STACK, CLIENT_TEXT } from '../../styles/fonts';

// ----------------------------------------------------------------------

const MuiCssBaseline = {
  styleOverrides: {
    html: {
      fontFamily: CLIENT_FONT_STACK,
    },
    body: {
      fontFamily: CLIENT_FONT_STACK,
      color: CLIENT_TEXT.primary,
      WebkitFontSmoothing: 'antialiased',
      MozOsxFontSmoothing: 'grayscale',
    },
  },
};

export const cssBaseline = { MuiCssBaseline };
