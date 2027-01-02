import { getInfoPelicula } from '#lib/server/tmdb/tmdb.ts'
import { traerCalificacion, agregarCalificacion } from '#lib/server/ratings/ratings.ts';
import { fail } from '@sveltejs/kit';

export async function load({ params, locals }){
    const user = locals.user ?? null;
    const pelicula = await getInfoPelicula(Number(params.id));
    const calificacion = locals.user ? await traerCalificacion(locals.user.id, Number(params.id)) : null;

    return { pelicula, calificacion, user };
}

export const actions = {
    calificar: async({ request, params, locals }) => {
        if(!locals.user){
            return fail(401, { error: 'Crea una cuenta para poder calificar'});
        }

        const data = await request.formData();
        const score = Number(data.get('calificacion'));
        const resena = data.get('resena')?.toString().trim() || null;


        // score * 2 es entero solo si va de medio en medio punto: 7, 7.5, 8...
        if(!Number.isInteger(score * 2) || score < 1 || score > 10){
            return fail(400, { error: 'La calificación debe ir de 1 a 10, en medios puntos'});
        }

        const pelicula = await getInfoPelicula(Number(params.id));

        await agregarCalificacion(locals.user.id, {
            id: Number(params.id),
            titulo: pelicula.title,
            anio: pelicula.release_date? Number(pelicula.release_date.slice(0, 4)) : null,
            poster_url: pelicula.poster_path ? 'https://image.tmdb.org/t/p/w500' + pelicula.poster_path : null
        }, score, resena);
    }
}