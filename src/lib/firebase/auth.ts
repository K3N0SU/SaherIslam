import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  GoogleAuthProvider,
  linkWithCredential,
  linkWithPhoneNumber,
  linkWithPopup,
  OAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  RecaptchaVerifier,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  unlink,
  updatePassword,
  updateProfile,
  type ConfirmationResult,
  type User,
} from 'firebase/auth'
import { Capacitor } from '@capacitor/core'
import { FirebaseAuthentication } from '@capacitor-firebase/authentication'
import { signInWithCredential } from 'firebase/auth'
import { auth } from './config'

export const googleProvider = () => {
  const p = new GoogleAuthProvider()
  p.setCustomParameters({ prompt: 'select_account' })
  return p
}
export const appleProvider = () => {
  const p = new OAuthProvider('apple.com')
  p.addScope('email')
  p.addScope('name')
  return p
}

async function popupOrRedirect(provider: GoogleAuthProvider | OAuthProvider) {
  try {
    return await signInWithPopup(auth, provider)
  } catch (e: unknown) {
    const code = (e as { code?: string }).code
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      await signInWithRedirect(auth, provider)
      return null
    }
    throw e
  }
}

const isNative = () => Capacitor.isNativePlatform()

export async function signInGoogle() {
  if (isNative()) {
    const r = await FirebaseAuthentication.signInWithGoogle()
    return signInWithCredential(auth, GoogleAuthProvider.credential(r.credential?.idToken, r.credential?.accessToken))
  }
  return popupOrRedirect(googleProvider())
}
export async function signInApple() {
  if (isNative()) {
    const r = await FirebaseAuthentication.signInWithApple({ skipNativeAuth: true })
    return signInWithCredential(auth, new OAuthProvider('apple.com').credential({ idToken: r.credential?.idToken, rawNonce: r.credential?.nonce }))
  }
  return popupOrRedirect(appleProvider())
}

export async function signUpEmail(name: string, email: string, password: string) {
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  if (name) await updateProfile(cred.user, { displayName: name })
  await sendEmailVerification(cred.user).catch(() => undefined)
  return cred
}
export const signInEmail = (email: string, password: string) => signInWithEmailAndPassword(auth, email, password)
export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email)
export const resendVerification = (u: User) => sendEmailVerification(u)
export const logOut = () => signOut(auth)

let verifier: RecaptchaVerifier | null = null
export function getRecaptcha(containerId: string) {
  if (verifier) {
    try { verifier.clear() } catch {}
  }
  verifier = new RecaptchaVerifier(auth, containerId, { size: 'invisible' })
  return verifier
}
export const startPhoneSignIn = (phone: string, containerId: string): Promise<ConfirmationResult> =>
  signInWithPhoneNumber(auth, phone, getRecaptcha(containerId))
export const startPhoneLink = (u: User, phone: string, containerId: string): Promise<ConfirmationResult> =>
  linkWithPhoneNumber(u, phone, getRecaptcha(containerId))

export const providerIds = (u: User) => u.providerData.map((p) => p.providerId)

export async function linkGoogle(u: User) { return linkWithPopup(u, googleProvider()) }
export async function linkApple(u: User) { return linkWithPopup(u, appleProvider()) }
export async function linkEmailPassword(u: User, email: string, password: string) {
  return linkWithCredential(u, EmailAuthProvider.credential(email, password))
}
export const unlinkProvider = (u: User, providerId: string) => unlink(u, providerId)

export async function withRecentLogin<T>(u: User, action: () => Promise<T>, password?: string): Promise<T> {
  try {
    return await action()
  } catch (e: unknown) {
    if ((e as { code?: string }).code !== 'auth/requires-recent-login') throw e
    const ids = providerIds(u)
    if (password && u.email && ids.includes('password')) {
      await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, password))
    } else if (ids.includes('google.com')) {
      await reauthenticateWithPopup(u, googleProvider())
    } else if (ids.includes('apple.com')) {
      await reauthenticateWithPopup(u, appleProvider())
    } else {
      throw new Error('Please sign out and sign in again, then retry.')
    }
    return action()
  }
}
export const changePassword = (u: User, current: string, next: string) =>
  withRecentLogin(u, () => updatePassword(u, next), current)
export const removeAccount = (u: User, password?: string) => withRecentLogin(u, () => deleteUser(u), password)

const MESSAGES: Record<string, string> = {
  'auth/invalid-email': 'That email address doesn’t look right.',
  'auth/user-not-found': 'No account found with that email.',
  'auth/wrong-password': 'Incorrect password.',
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/email-already-in-use': 'An account already uses this email. Try signing in instead.',
  'auth/weak-password': 'Password should be at least 8 characters.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/popup-closed-by-user': 'Sign-in window was closed.',
  'auth/cancelled-popup-request': 'Sign-in was cancelled.',
  'auth/network-request-failed': 'Network error. Check your connection.',
  'auth/invalid-phone-number': 'Enter the phone number with country code, e.g. +1 555 123 4567.',
  'auth/invalid-verification-code': 'That code is not correct.',
  'auth/code-expired': 'The code expired. Send a new one.',
  'auth/missing-verification-code': 'Enter the 6-digit code.',
  'auth/credential-already-in-use': 'That sign-in method is already linked to another account.',
  'auth/provider-already-linked': 'That method is already linked.',
  'auth/account-exists-with-different-credential': 'You already have an account with this email using a different sign-in method. Sign in with that method, then link this one in Settings.',
  'auth/requires-recent-login': 'Please sign in again to do this.',
  'auth/unauthorized-domain': 'This website domain is not authorized in Firebase Authentication settings.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled yet.',
  'auth/quota-exceeded': 'SMS quota reached for today. Try another sign-in method.',
}
export function authError(e: unknown): string {
  const code = (e as { code?: string })?.code ?? ''
  return MESSAGES[code] ?? (e as Error)?.message?.replace('Firebase: ', '') ?? 'Something went wrong.'
}
