import { getInfoPelicula } from '#lib/server/tmdb/tmdb.ts'

export async function load({params}){
    const pelicula = await getInfoPelicula(Number(params.id));

    return { pelicula };
}