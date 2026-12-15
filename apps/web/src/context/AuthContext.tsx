import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { signIn, signUp, signOut, getCurrentUser, fetchAuthSession, confirmSignUp, resendSignUpCode, fetchUserAttributes, signInWithRedirect } from 'aws-amplify/auth'
import type { User, AuthContextType, LoginInput, RegisterInput, UpdateProfileInput } from '@/types/auth'
import { storage } from '@/utils/storage'
import { STORAGE_KEYS } from '@/config/constants'
import { canStartGame } from '@/api/game'
import { userFromClaims } from '@/utils/authUser'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check current auth session on mount
    const checkAuthSession = async () => {
      try {
        const currentUser = await getCurrentUser()
        const session = await fetchAuthSession()
        let attributes: Record<string, string | undefined> = {}
        try {
          attributes = await fetchUserAttributes() as Record<string, string | undefined>
        } catch (attrErr) {
          console.log('Could not fetch user attributes, using fallback:', attrErr)
          // For OAuth users, extract from ID token payload
          const payload = session.tokens?.idToken?.payload as Record<string, any> | undefined
          if (payload) {
            attributes = {
              email: payload.email as string,
              preferred_username: payload.preferred_username as string,
              name: payload.name as string,
              given_name: payload.given_name as string,
            }
          }
        }
        
        if (currentUser && session.tokens) {
          // For OAuth/federated users, also check ID token payload for name
          const payload = session.tokens?.idToken?.payload as Record<string, unknown> | undefined
          // Default tier, the real one is fetched from the backend below
          const user = userFromClaims({
            userId: currentUser.userId,
            attributes,
            payload,
            fallbackEmail: currentUser.signInDetails?.loginId,
          })
          
          setUser(user)
          
          // Store token for API calls
          const idToken = session.tokens.idToken?.toString()
          if (idToken) {
            storage.set(STORAGE_KEYS.AUTH_TOKEN, idToken)
            storage.set(STORAGE_KEYS.USER, user)
          }

          // Fetch actual tier from backend
          try {
            const result = await canStartGame()
            if (result?.rateLimit?.tier && result.rateLimit.tier !== 'FREE') {
              const updatedUser = { ...user, tier: result.rateLimit.tier }
              setUser(updatedUser)
              storage.set(STORAGE_KEYS.USER, updatedUser)
            }
          } catch (tierErr) {
            console.log('Could not fetch tier:', tierErr)
          }
        }
      } catch (error) {
        console.log('No authenticated user:', error)
        // Clear any stale data
        storage.remove(STORAGE_KEYS.USER)
        storage.remove(STORAGE_KEYS.AUTH_TOKEN)
      } finally {
        setIsLoading(false)
      }
    }
    
    checkAuthSession()
  }, [])

  const login = async (input: LoginInput) => {
    try {
      const normalizedEmail = input.email.toLowerCase().trim()
      const { isSignedIn, nextStep } = await signIn({
        username: normalizedEmail,
        password: input.password,
      })
      
      if (isSignedIn) {
        // Get user details and session
        const currentUser = await getCurrentUser()
        const session = await fetchAuthSession()
        const attributes = await fetchUserAttributes()
        
        const user = userFromClaims({
          userId: currentUser.userId,
          attributes: attributes as Record<string, string | undefined>,
          payload: session.tokens?.idToken?.payload as Record<string, unknown> | undefined,
          fallbackEmail: normalizedEmail,
        })
        
        setUser(user)
        
        // Store token for API calls
        const idToken = session.tokens?.idToken?.toString()
        if (idToken) {
          storage.set(STORAGE_KEYS.AUTH_TOKEN, idToken)
          storage.set(STORAGE_KEYS.USER, user)
        }
      } else if (nextStep.signInStep === 'CONFIRM_SIGN_UP') {
        throw new Error('Please confirm your email before signing in')
      }
    } catch (error: any) {
      console.error('Login error:', error)
      throw new Error(error.message || 'Failed to login')
    }
  }

  const register = async (input: RegisterInput) => {
    try {
      const normalizedEmail = input.email.toLowerCase().trim()
      
      // Check username availability before signing up
      const gameEndpoint = import.meta.env.VITE_GAME_ENDPOINT || 'https://l8ra6nktb6.execute-api.us-east-1.amazonaws.com/game/graphql'
      const publicEndpoint = gameEndpoint.replace('/game/graphql', '/game/public')
      try {
        const checkResponse = await fetch(publicEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: `query CheckUsernameAvailable($username: String!) { checkUsernameAvailable(username: $username) { available } }`,
            variables: { username: input.username },
            operationName: 'CheckUsernameAvailable',
          }),
        })
        const checkResult = await checkResponse.json()
        if (checkResult.data?.checkUsernameAvailable?.available === false) {
          throw new Error('Username is already taken. Please choose a different one.')
        }
      } catch (checkError: any) {
        // If the error is our own "username taken" error, re-throw it
        if (checkError.message?.includes('already taken')) {
          throw checkError
        }
        // Block registration if the availability check fails — prevents duplicate usernames
        throw new Error('Unable to verify username availability. Please try again.')
      }
      
      // Split username into given name and family name for Cognito
      // If username doesn't have a space, use it as given name and set family name to username
      const nameParts = input.username.trim().split(' ')
      const givenName = nameParts[0] || input.username
      const familyName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : input.username
      
      const { isSignUpComplete, userId, nextStep } = await signUp({
        username: normalizedEmail,
        password: input.password,
        options: {
          userAttributes: {
            email: normalizedEmail,
            preferred_username: input.username.toLowerCase().trim(),
            name: input.username, // Full name
            given_name: givenName,
            family_name: familyName,
          },
        },
      })
      
      if (!isSignUpComplete && nextStep.signUpStep === 'CONFIRM_SIGN_UP') {
        // User needs to confirm email
        throw new Error('CONFIRM_EMAIL_REQUIRED')
      }
      
      if (isSignUpComplete && userId) {
        // Auto-login after successful registration
        await login({ email: normalizedEmail, password: input.password })
      }
    } catch (error: any) {
      console.error('Registration error:', error)
      if (error.message === 'CONFIRM_EMAIL_REQUIRED') {
        throw error
      }
      throw new Error(error.message || 'Failed to register')
    }
  }
  
  const confirmEmail = async (email: string, code: string) => {
    try {
      await confirmSignUp({
        username: email.toLowerCase().trim(),
        confirmationCode: code,
      })
    } catch (error: any) {
      console.error('Email confirmation error:', error)
      throw new Error(error.message || 'Failed to confirm email')
    }
  }

  const resendCode = async (email: string) => {
    try {
      await resendSignUpCode({
        username: email.toLowerCase().trim(),
      })
    } catch (error: any) {
      console.error('Resend code error:', error)
      throw new Error(error.message || 'Failed to resend code')
    }
  }

  const logout = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setUser(null)
      storage.remove(STORAGE_KEYS.USER)
      storage.remove(STORAGE_KEYS.AUTH_TOKEN)
      storage.remove(STORAGE_KEYS.REFRESH_TOKEN)
    }
  }

  const updateProfile = async (input: UpdateProfileInput) => {
    // TODO: Implement actual update profile API call
    console.log('Update profile:', input)
    
    if (user) {
      const updatedUser = { ...user, ...input }
      setUser(updatedUser)
      storage.set(STORAGE_KEYS.USER, updatedUser)
    }
  }

  const loginWithGoogle = async () => {
    try {
      await signInWithRedirect({ provider: 'Google' })
    } catch (error) {
      console.error('Google sign-in error:', error)
    }
  }

  // After the nickname changes: new tokens carry the new preferred_username to the API.
  const refreshUser = async () => {
    const currentUser = await getCurrentUser()
    const session = await fetchAuthSession({ forceRefresh: true })
    let attributes: Record<string, string | undefined> = {}
    try {
      attributes = await fetchUserAttributes() as Record<string, string | undefined>
    } catch (attrErr) {
      console.log('Could not fetch user attributes, using the token:', attrErr)
    }
    const refreshed = userFromClaims({
      userId: currentUser.userId,
      attributes,
      payload: session.tokens?.idToken?.payload as Record<string, unknown> | undefined,
      fallbackEmail: user?.email || currentUser.signInDetails?.loginId,
      tier: user?.tier,
    })
    setUser(refreshed)
    storage.set(STORAGE_KEYS.USER, refreshed)
    const idToken = session.tokens?.idToken?.toString()
    if (idToken) storage.set(STORAGE_KEYS.AUTH_TOKEN, idToken)
  }

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    loginWithGoogle,
    register,
    logout,
    updateProfile,
    confirmEmail,
    resendCode,
    refreshUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
