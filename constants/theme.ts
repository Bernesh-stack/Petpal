import { Platform, StyleSheet } from 'react-native';

export const COLORS = {
  background: '#F5F0E6',
  surface: '#FFFFFF',
  inputBackground: '#F7F3EB',
  primary: '#245744',
  primaryLight: '#E5EDE7',
  secondary: '#D77C5B',
  accent: '#E9C66D',
  text: '#282C28',
  textSecondary: '#777A72',
  placeholder: '#96968F',
  border: '#E4DED2',
  divider: '#E6E0D4',
  success: '#5B8C68',
  warning: '#D69A3A',
  error: '#C65D52',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 20,
  xl: 28,
  full: 999,
} as const;

export const TYPOGRAPHY = {
  heading: 28,
  subheading: 22,
  title: 18,
  body: 16,
  caption: 13,
  small: 11,
} as const;

export const FONTS = {
  serif: Platform.select({
    ios: 'Georgia',
    android: 'serif',
    web: 'Georgia, "Times New Roman", serif',
    default: 'serif',
  }),
} as const;

// Shared header & auth UI primitives
export const AUTH_COMMON_STYLES = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardAvoid: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoCircle: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoCircleLg: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandName: {
    fontFamily: FONTS.serif,
    fontSize: 20,
    color: COLORS.text,
    letterSpacing: -0.2,
  },
  accentDot: {
    width: 10,
    height: 10,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondary,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: '#F1EDE5',
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    gap: 16,
    shadowColor: '#282C28',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  fieldContainer: {
    gap: 6,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.text,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.inputBackground,
    paddingHorizontal: SPACING.md,
    fontSize: 15,
    color: COLORS.text,
  },
  passwordContainer: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.inputBackground,
    paddingLeft: SPACING.md,
    paddingRight: SPACING.sm,
  },
  passwordInput: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    color: COLORS.text,
  },
  eyeButton: {
    padding: SPACING.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButton: {
    height: 54,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonDisabled: {
    opacity: 0.65,
  },
  primaryButtonText: {
    color: COLORS.surface,
    fontSize: 15.5,
    fontWeight: '700',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 18,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.divider,
  },
  dividerText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  pressed: {
    opacity: 0.78,
  },
});

// Welcome Screen Styles
export const WELCOME_STYLES = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoCircle: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandName: {
    fontFamily: FONTS.serif,
    fontSize: 21,
    color: COLORS.text,
    letterSpacing: -0.2,
  },
  accentDot: {
    width: 10,
    height: 10,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondary,
  },
  hero: {
    flex: 1,
    justifyContent: 'center',
    gap: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  imageCard: {
    width: '100%',
    flex: 1,
    minHeight: 280,
    maxHeight: 440,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: COLORS.primaryLight,
    shadowColor: '#282C28',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  copyBlock: {
    gap: SPACING.sm + 2,
  },
  heading: {
    fontFamily: FONTS.serif,
    fontSize: 36,
    lineHeight: 43,
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  description: {
    fontSize: 15.5,
    lineHeight: 23,
    color: COLORS.textSecondary,
    paddingRight: SPACING.sm,
  },
  actions: {
    gap: SPACING.md,
    paddingTop: SPACING.md,
  },
  primaryButton: {
    height: 54,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    color: COLORS.surface,
    fontSize: 15.5,
    fontWeight: '700',
  },
  secondaryLinkButton: {
    paddingVertical: SPACING.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryLinkText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.78,
  },
});

// Sign Up Screen Styles
export const SIGNUP_STYLES = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  headerSpacer: {
    marginBottom: SPACING.lg,
  },
  heading: {
    fontFamily: FONTS.serif,
    fontSize: 32,
    lineHeight: 38,
    color: COLORS.text,
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 18,
    marginBottom: 18,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  termsText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },
  termsLink: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  googleButton: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  googleBadge: {
    width: 22,
    height: 22,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleBadgeText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4285F4',
    lineHeight: 20,
  },
  googleButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  loginRow: {
    marginTop: SPACING.lg,
  },
  pressed: {
    opacity: 0.78,
  },
});

// Bottom Tab Bar tokens & styles
export const TAB_BAR_COLORS = {
  active: COLORS.primary,
  inactive: '#3F433E',
  background: COLORS.surface,
  border: COLORS.border,
} as const;

export const TAB_BAR_STYLES = StyleSheet.create({
  bar: {
    backgroundColor: TAB_BAR_COLORS.background,
    borderTopWidth: 1,
    borderTopColor: TAB_BAR_COLORS.border,
    elevation: 0,
    shadowOpacity: 0,
    paddingTop: 8,
  },
  item: {
    paddingVertical: 2,
  },
  label: {
    fontSize: 11.5,
    fontWeight: '500',
    marginTop: 2,
  },
});

// Login Screen Styles
export const LOGIN_STYLES = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
  },
  heading: {
    fontFamily: FONTS.serif,
    fontSize: 34,
    lineHeight: 40,
    color: COLORS.text,
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    paddingTop: 2,
  },
  forgotPasswordText: {
    color: COLORS.primary,
    fontSize: 13.5,
    fontWeight: '700',
  },
  submitButton: {
    marginTop: 20,
  },
  signupRow: {
    marginTop: 2,
  },
  pressed: {
    opacity: 0.78,
  },
});

// Vaccination Screen Styles
export const VACCINATION_STYLES = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
  },
  heading: {
    fontSize: TYPOGRAPHY.heading,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  list: {
    flexGrow: 1,
    paddingBottom: SPACING.xl,
  },
  empty: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    marginTop: SPACING.xl,
  },

addButton: {
  backgroundColor: COLORS.primary,
  padding: SPACING.md,
  borderRadius: RADIUS.md,
  alignItems: 'center',
  marginVertical: SPACING.md,
},

  addButtonText: {
    color: COLORS.surface,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '600',
  },

});

// Vaccination Form Styles
export const VACCINATION_FORM_STYLES = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  heading: {
    fontSize: TYPOGRAPHY.heading,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  field: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontSize: TYPOGRAPHY.body,
    color: COLORS.text,
  },
  multiline: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  cancelButton: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.body,
    padding: SPACING.sm,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    color: COLORS.surface,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '600',
    overflow: 'hidden',
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  disabledButton: {
    opacity: 0.5,
  },
});

// Vaccination Card Styles
export const VACCINATION_CARD_STYLES = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  titleContainer: {
    flex: 1,
  },
  vaccineName: {
    fontSize: TYPOGRAPHY.title,
    fontWeight: '700',
    color: COLORS.text,
  },
  category: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.caption,
    marginTop: SPACING.xs,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  statusText: {
    fontSize: TYPOGRAPHY.small,
    fontWeight: '600',
  },
  completed: {
    color: COLORS.success,
    fontSize: TYPOGRAPHY.caption,
    marginTop: SPACING.md,
  },
  date: {
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    fontSize: TYPOGRAPHY.body,
  },
  dueDate: {
    color: COLORS.warning,
    marginTop: SPACING.xs,
    fontSize: TYPOGRAPHY.caption,
  },
  detail: {
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    fontSize: TYPOGRAPHY.caption,
  },
});

