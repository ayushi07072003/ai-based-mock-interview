export function getClerkPublishableKey(): string {
  const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
  
  if (!key) {
    throw new Error(
      'Missing Clerk publishable key. Please set VITE_CLERK_PUBLISHABLE_KEY in your environment variables.'
    )
  }
  
  return key
}