export { requestCode, signOut, verifyCode } from './api/authApi';
export { useSignOut } from './api/authQueries';
export { signInFrom } from './model/returnPath';
export { codeCheckSchema, codeRequestSchema, type CodeCheck } from './model/schemas';

export const signInPage = async () => ({
  Component: (await import('./pages/SignInPage')).SignInPage,
});
