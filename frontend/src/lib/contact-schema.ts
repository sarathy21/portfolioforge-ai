import { z } from 'zod'

// Shared by the Bento contact form now and by the contact API route when it is added.
export const ContactSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(100, 'Keep your name under 100 characters.'),
  email: z.string().trim().max(254, 'Enter a valid email address.').pipe(z.email('Enter a valid email address.')),
  message: z.string().trim().min(10, 'Write at least 10 characters.').max(2000, 'Keep your message under 2000 characters.'),
  /** Honeypot: people never see this field, so any value means a bot. */
  website: z.string().optional(),
})

export type ContactInput = z.infer<typeof ContactSchema>

/** A filled honeypot gets a fake success, so the bot learns nothing. */
export const isBot = (input: Pick<ContactInput, 'website'>) => !!input.website?.trim()
