import NextAuth from 'next-auth';
import { authOptions } from '@/server/auth';

// The redirect URI is built from NEXTAUTH_URL: <NEXTAUTH_URL>/api/auth/callback/discord
export default NextAuth(authOptions);
