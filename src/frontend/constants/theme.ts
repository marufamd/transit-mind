export const COLORS = {
  surface: '#1f0f0d',
  surfaceContainerLowest: '#1a0c0a', // added for deeper recessed elements
  surfaceContainerLow: '#281715',
  surfaceContainer: '#2d1b19',
  surfaceContainerHigh: '#392421',   // added for glassmorphism
  surfaceContainerHighest: '#44302d',
  
  primary: '#ffb4a9',
  primaryContainer: '#DA251D',
  onPrimaryContainer: '#ffffff',
  primaryFixedDim: '#e69085',
  
  onSurface: '#fcdbd6',
  onSurfaceVariant: '#e6bdb7',
  
  outline: '#ad8883',
  outlineVariant: '#5d403b',
  
  errorContainer: '#93000a',
  onErrorContainer: '#ffdad6',
  
  tertiary: '#9dcaff',
  tertiaryContainer: '#0074c0',
  onTertiaryContainer: '#cce5ff',

  transparent: 'transparent',
  glassOverlay: 'rgba(57, 36, 33, 0.70)', // surfaceContainerHigh @ 70% 
  ghostBorder: 'rgba(93, 64, 59, 0.15)',  // outlineVariant @ 15%
};

export const SIZES = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  xxxl: 48,
};

export const RADIUS = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  full: 999,
};

export const FONTS = {
  displayLg: {
    fontFamily: 'Manrope-ExtraBold', 
    fontWeight: '800' as const,
    fontSize: 36,
    letterSpacing: -1,
  },
  headlineMd: {
    fontFamily: 'Manrope-Bold',
    fontWeight: '700' as const,
    fontSize: 24,
  },
  bodyLg: {
    fontFamily: 'Inter-Medium',
    fontWeight: '500' as const,
    fontSize: 16,
  },
  bodySm: {
    fontFamily: 'Inter-Regular',
    fontWeight: '400' as const,
    fontSize: 12,
  },
};
