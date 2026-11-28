import type { NextAuthOptions } from 'next-auth';
import DiscordProvider from 'next-auth/providers/discord';

/**
 * next-auth configuration, shared by the auth route (pages/api/auth/[...nextauth].ts)
 * and by API routes that check the session with getServerSession().
 */
export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID as string,
      clientSecret: process.env.DISCORD_CLIENT_SECRET as string,
      // https://discord.com/developers/docs/topics/oauth2#shared-resources-oauth2-scopes
      authorization: { params: { scope: 'identify' } },
      // Discord adds `iss=https://discord.com` to the OAuth callback (RFC 9207).
      // openid-client rejects the callback unless the issuer is configured and matches it.
      issuer: 'https://discord.com',
    }),
  ],
  callbacks: {
    // Expose the Discord user ID as session.user.id
    async jwt({ token, account }) {
      if (account) {
        token.sub = account.providerAccountId;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.sub;
      return session;
    },
  },
};
