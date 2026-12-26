import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
    DATABASE_URL: {},
    TMDB_ACCESS_TOKEN: {}
});