export const origin=process.env.SITE_URL?.replace(/\/$/,"") || (process.env.VERCEL_PROJECT_PRODUCTION_URL?"https://"+process.env.VERCEL_PROJECT_PRODUCTION_URL:"http://localhost:3000")
