import { betterAuth } from 'better-auth';
import { dash } from "@better-auth/infra";
import { sveltekitCookies } from "better-auth/svelte-kit";
import { getRequestEvent } from '$app/server';
import { BETTER_AUTH_API_KEY, BETTER_AUTH_SECRET, DATABASE_URL } from "$app/env/private";
import { Pool } from 'pg';

export const auth = betterAuth({
	baseURL: {
		allowedHosts: ['localhost:5173', 'jasmine-woozy-zoologist.ngrok-free.dev']
  },

  database: new Pool({
    connectionString: DATABASE_URL,
    options: '-c search_path=auth'

  }),

	secret: BETTER_AUTH_SECRET,
	emailAndPassword: { enabled: true },
  plugins: [
    dash({ apiKey: BETTER_AUTH_API_KEY }),
    sveltekitCookies(getRequestEvent)
  ]

});
