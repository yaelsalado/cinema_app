import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
    DATABASE_URL: {},
    TMDB_ACCESS_TOKEN: {},
    BETTER_AUTH_SECRET: {},
    BETTER_AUTH_API_KEY: {}
});