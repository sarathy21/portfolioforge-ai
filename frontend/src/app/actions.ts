'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function login(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Email and password are required' }
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signup(formData: FormData) {
  const fullName = formData.get('fullName') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const confirmPassword = formData.get('confirmPassword') as string

  if (!fullName || !email || !password || !confirmPassword) {
    return { error: 'All fields are required' }
  }

  if (password !== confirmPassword) {
    return { error: 'Passwords do not match' }
  }

  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters' }
  }

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  // Handle both cases safely (session exists vs null)
  if (data.session) {
    // If we have an active session, we are authenticated as the new user.
    // RLS (auth.uid() = id) allows us to insert our own profile.
    const { error: profileError } = await supabase.from('profiles').insert({
      id: data.user!.id,
      full_name: fullName,
      username: email.split('@')[0] + Math.floor(Math.random() * 10000), // Unique placeholder
    })

    if (profileError) {
      console.error('Profile creation failed:', profileError)
      return { error: 'Account created, but profile creation failed: ' + profileError.message }
    }
    
    revalidatePath('/', 'layout')
    redirect('/dashboard')
  } else {
    // Session is null (Email confirmation is enabled on the Supabase project)
    // We cannot insert the profile here because we are not authenticated.
    // The user must confirm their email first, then log in, then we'd need to create the profile.
    // As per instructions, "Keep email confirmation disabled for this development phase."
    return { error: 'Signup succeeded, but email confirmation is currently enabled on the Supabase project. Please disable it in Supabase Auth settings to proceed with development.' }
  }
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
