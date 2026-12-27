import { getCartelera, getTendencias } from '#lib/server/tmdb/tmdb.ts'

export async function load() {
    const [peliculasCartelera, peliculasTendencias] = await Promise.all([
        getCartelera(),
        getTendencias()
    ]);
    return { 
        peliculasCartelera,
        peliculasTendencias
    };
}