import { TMDB_ACCESS_TOKEN } from '$app/env/private'

export async function getCartelera(){
    const url = 'https://api.themoviedb.org/3/movie/now_playing?language=es-MX&region=MX&page=1';
    const response = await fetch(url, {
        headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` }
    });

    if(!response.ok){
        throw new Error(`ERROR CON TMDB ${response.status}`);
    }

    const data = await response.json();

    return data.results;
}