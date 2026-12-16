/** The public address. Vercel fills this in with the custom domain once one is connected. */
export const SITE = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'axiominstitute.vercel.app'}`;
