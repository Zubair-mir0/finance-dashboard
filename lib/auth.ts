import { NextAuthOptions } from 'next-auth';
import { FirestoreAdapter } from '@auth/firebase-adapter';
import GoogleProvider from 'next-auth/providers/google';
import { initializeFirebaseAdmin, getAdminFirestore } from './firebase-admin';

declare module 'next-auth' {
  interface User {
    id: string;
  }
  
  interface Session {
    user: User & {
      id: string;
    };
  }
}

export const authOptions: NextAuthOptions = {
  // Configure one or more authentication providers
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    // Add more providers here
  ],
  // Use Firebase as the database adapter
  adapter: FirestoreAdapter({
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
    credential: initializeFirebaseAdmin().options.credential,
  }),
  // Enable debug logs in development
  debug: process.env.NODE_ENV === 'development',
  // Configure session
  session: {
    strategy: 'jwt',
  },
  // Custom pages
  pages: {
    signIn: '/login',
    error: '/login',
  },
  // Callbacks
  callbacks: {
    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.sub!;
      }
      return session;
    },
    async jwt({ token }) {
      return token;
    },
  },
};
