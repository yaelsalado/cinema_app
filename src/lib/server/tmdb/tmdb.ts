import { TMDB_ACCESS_TOKEN } from '$app/env/private'
import type { Pelicula } from '#lib/types/peliculas.ts';

export async function getCartelera(): Promise<Pelicula[]> {
    const url = 'https://api.themoviedb.org/3/movie/now_playing?language=es-MX&region=MX&page=1';
    const response = await fetch(url, {
        headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` }
    });


    if(!response.ok){
        throw new Error(`ERROR CON TMDB ${response.status}`);
    }

    const data = await response.json();

    return data.results.slice(0,10).map((movie: TMDBMovie)=>({
        id_tmdb: movie.id,
        nombre_pelicula: movie.title,
        anio_pelicula: movie.release_date
        ? Number(movie.release_date.substring(0,4)) : 0,
        poster_url: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : ''
    }));
}

export async function getTendencias(): Promise<Pelicula[]> {
    const cartelera = await getCartelera();
    const repeated = new Set<number>();

    for(const pelicula of cartelera){
        repeated.add(pelicula.id_tmdb);
    }


    const url = 'https://api.themoviedb.org/3/movie/popular?language=es-MX&region=MX&page=1';
    const response = await fetch(url, {
        headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` }
    })

    if(!response.ok){
        throw new Error(`ERROR CON TMDB ${response.status}`);
    }

    const data = await response.json();
    
    const tendencias: TMDBMovie[] = []; 

    for(const pelicula of data.results){
        if(!repeated.has(pelicula.id)){
            tendencias.push(pelicula);
        }

        if(tendencias.length === 10){
            break;
        }

    }

    return tendencias.map((movie: TMDBMovie) => ({
        id_tmdb: movie.id,
        nombre_pelicula: movie.title,
        anio_pelicula: movie.release_date
        ? Number(movie.release_date.substring(0,4)) : 0,
        poster_url: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : ''
    }));

}

export async function getInfoPelicula(id: number){
    const url = `https://api.themoviedb.org/3/movie/${id}?language=es-MX&append_to_response=credits`;
    const response = await fetch(url, {
        headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` }
    })

    if(!response.ok){
        throw new Error(`ERROR CON TMDB ${response.status}`);
    }
    
    return await response.json();
}
