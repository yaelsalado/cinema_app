import { pool } from "#lib/server/db/db.ts";
import type { Calificacion } from '#lib/types/calificacion.ts';

export async function agregarCalificacion(usuarioId: string, pelicula: {id: number, titulo: string, anio: number | null, poster_url: string | null}, score: number, resena: string | null){
    await pool.query(
        `insert into pelicula (id_tmdb, nombre_pelicula, anio_pelicula, poster_url)
        values ($1, $2, $3, $4)
        on conflict (id_tmdb) do nothing`,
        [pelicula.id, pelicula.titulo, pelicula.anio, pelicula.poster_url]
    );

    await pool.query(
        `insert into calificacion (id_usuario, id_tmdb, score_usuario, resena_usuario)
        values ($1, $2, $3, $4)
        on conflict (id_usuario, id_tmdb) do update set
        score_usuario = excluded.score_usuario,
        resena_usuario = coalesce(excluded.resena_usuario, calificacion.resena_usuario),
        ultima_vez_calificado = now()`,
        [usuarioId, pelicula.id, score, resena]
    )
}

export async function traerCalificacion(usuarioId: string, peliculaId: number): Promise<Calificacion | null>{
    const result = await pool.query(
        `select score_usuario, resena_usuario
        from calificacion
        where id_usuario =$1 and id_tmdb = $2`,
        [usuarioId, peliculaId]
    )

    return result.rows[0] ?? null;
}
