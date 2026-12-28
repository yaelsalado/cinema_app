<script lang="ts">
    import type { PageProps } from './$types';

    // Solo los campos de TMDB que usa esta página
    interface Pelicula {
        title: string;
        tagline?: string;
        overview?: string;
        poster_path?: string | null;
        backdrop_path?: string | null;
        release_date?: string;
        runtime?: number;
        vote_average?: number;
        genres?: { id: number; name: string }[];
        // Solo llega si pides append_to_response=credits
        credits?: {
            cast: { id: number; name: string; character: string }[];
            crew: { name: string; job: string }[];
        };
    }

    let { data }: PageProps = $props();

    const pelicula: Pelicula = $derived(data.pelicula);
    const generos = $derived(pelicula.genres ?? []);
    const calificacion = $derived(pelicula.vote_average ?? 0);
    const reparto = $derived(pelicula.credits?.cast.slice(0, 6) ?? []);
    const director = $derived(
        pelicula.credits?.crew.find((persona) => persona.job === 'Director')
    );

    // Une año y duración, y se salta el que falte: "2024 · 2 h 15 min"
    const datos = $derived(
        [pelicula.release_date?.split('-')[0], formatearDuracion(pelicula.runtime ?? 0)]
            .filter((dato) => dato)
            .join(' · ')
    );

    // 135 -> "2 h 15 min"
    function formatearDuracion(minutos: number) {
        const horas = Math.floor(minutos / 60);
        const resto = minutos % 60;

        if (minutos === 0) return '';
        if (horas === 0) return `${resto} min`;
        if (resto === 0) return `${horas} h`;
        return `${horas} h ${resto} min`;
    }
</script>

<svelte:head>
    <title>{pelicula.title}</title>
</svelte:head>

<main class="pagina">
    <nav class="barra">
        <a class="volver" href="/"><span aria-hidden="true">←</span> Volver</a>
    </nav>

    {#if pelicula.backdrop_path}
        <!-- alt vacío: la imagen es solo decoración -->
        <div class="fondo">
            <img src={`https://image.tmdb.org/t/p/w1280${pelicula.backdrop_path}`} alt="" />
        </div>
    {/if}

    <article class="ficha">
        {#if pelicula.poster_path}
            <img
                class={['poster', pelicula.backdrop_path && 'encimado']}
                src={`https://image.tmdb.org/t/p/w500${pelicula.poster_path}`}
                alt="Póster de {pelicula.title}"
            />
        {:else}
            <div class={['poster', 'sin-poster', pelicula.backdrop_path && 'encimado']}>
                Sin póster
            </div>
        {/if}

        <header class="cabecera">
            <h1>{pelicula.title}</h1>

            {#if datos}
                <p class="datos">{datos}</p>
            {/if}

            {#if calificacion > 0}
                <p class="calificacion">
                    <span class="solo-lector">Calificación en TMDB:</span>
                    <span aria-hidden="true">★</span>
                    <strong>{calificacion.toFixed(1)}</strong>
                    <span class="maximo">/10 <span aria-hidden="true">en TMDB</span></span>
                </p>
            {:else}
                <p class="datos">Sin calificación</p>
            {/if}
        </header>

        <div class="cuerpo">
            {#if generos.length > 0}
                <ul class="generos" aria-label="Géneros">
                    {#each generos as genero (genero.id)}
                        <li>{genero.name}</li>
                    {/each}
                </ul>
            {/if}

            <section>
                <h2>Sinopsis</h2>
                <p class={['sinopsis', !pelicula.overview && 'vacia']}>
                    {pelicula.overview || 'Sinopsis no disponible.'}
                </p>
            </section>

            {#if director}
                <section>
                    <h2>Dirección</h2>
                    <p>{director.name}</p>
                </section>
            {/if}

            {#if reparto.length > 0}
                <section>
                    <h2>Reparto</h2>
                    <ul class="reparto">
                        {#each reparto as actor (actor.id)}
                            <li>
                                <strong>{actor.name}</strong>
                                <span>{actor.character}</span>
                            </li>
                        {/each}
                    </ul>
                </section>
            {/if}
        </div>
    </article>
</main>

<style>
    .pagina {
        /* Mismos colores que la página principal */
        --rojo: #b3141c;
        --crema: #fbf3e0;
        --crema-oscuro: #eddfc0;
        --texto: #2b1713;
        --texto-suave: #755b50;

        --margen: clamp(1rem, 5vw, 4rem);

        min-height: 100vh;
        padding-bottom: 3rem;
        box-sizing: border-box;
        background: var(--crema);
        color: var(--texto);
    }

    p,
    ul {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    /* ---------- Barra para regresar ---------- */
    .barra {
        padding: 0 var(--margen);
    }

    .volver {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        min-height: 48px; /* fácil de tocar con el dedo */
        color: var(--rojo);
        font-weight: 700;
        text-decoration: none;
    }

    .volver:hover {
        text-decoration: underline;
    }

    .volver:focus-visible {
        outline: 3px solid var(--rojo);
        outline-offset: 2px;
    }

    /* ---------- Imagen de fondo ---------- */
    .fondo {
        position: relative;
        height: clamp(180px, 36vw, 440px);
        background: var(--crema-oscuro);
    }

    .fondo img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 25%;
    }

    /* Degradado que funde la foto con el color de la página */
    .fondo::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(transparent 50%, var(--crema));
    }

    /* ---------- Ficha (celular) ---------- */
    .ficha {
        display: grid;
        grid-template-columns: 112px 1fr;
        grid-template-areas:
            'poster cabecera'
            'cuerpo cuerpo';
        gap: 1.5rem 1rem;
        max-width: 72rem;
        margin: 0 auto;
        padding: 1rem var(--margen) 0;
    }

    .poster {
        grid-area: poster;
        position: relative; /* para quedar encima del fondo */
        display: block;
        width: 100%;
        aspect-ratio: 2 / 3;
        object-fit: cover;
        border-radius: 8px;
        background: var(--crema-oscuro);
    }

    /* Sube el póster para que tape parte del fondo */
    .encimado {
        margin-top: -4rem;
    }

    .sin-poster {
        display: grid;
        place-items: center;
        color: var(--texto-suave);
        font-size: 0.875rem;
    }

    .cabecera {
        grid-area: cabecera;
        display: grid;
        gap: 0.5rem;
        align-content: start;
        min-width: 0;
    }

    h1 {
        margin: 0;
        color: var(--rojo);
        font-size: clamp(1.5rem, 5vw, 3.75rem);
        font-weight: 800;
        line-height: 1.05;
        text-transform: uppercase;
        text-wrap: balance;
        /* Parte las palabras muy largas para que no se salgan */
        hyphens: auto;
        overflow-wrap: anywhere;
    }

    .datos,
    .maximo {
        color: var(--texto-suave);
    }

    .calificacion {
        color: var(--rojo);
        font-size: 1.25rem;
    }

    .maximo {
        font-size: 0.875rem;
    }

    /* ---------- Géneros, sinopsis y reparto ---------- */
    .cuerpo {
        grid-area: cuerpo;
        display: grid;
        gap: 1.5rem;
        align-content: start;
        min-width: 0;
    }

    .generos {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
    }

    .generos li {
        padding: 0.25rem 0.75rem;
        border-radius: 99px;
        background: var(--crema-oscuro);
        font-size: 0.875rem;
    }

    .frase {
        color: var(--texto-suave);
        font-size: 1.125rem;
        font-style: italic;
    }

    h2 {
        margin: 0 0 0.5rem;
        color: var(--rojo);
        font-size: 1.125rem;
    }

    .sinopsis {
        max-width: 62ch;
        font-size: 1.0625rem;
        line-height: 1.7;
        text-wrap: pretty;
    }

    .vacia {
        color: var(--texto-suave);
    }

    .reparto {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 1rem;
    }

    .reparto li {
        display: grid;
    }

    .reparto span {
        color: var(--texto-suave);
        font-size: 0.875rem;
    }

    /* Invisible en pantalla, pero los lectores de pantalla lo leen */
    .solo-lector {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
    }

    /* ---------- Tablet y escritorio ---------- */
    @media (min-width: 768px) {
        .ficha {
            grid-template-columns: minmax(220px, 320px) 1fr;
            /* La segunda fila toma el espacio que sobra */
            grid-template-rows: auto 1fr;
            grid-template-areas:
                'poster cabecera'
                'poster cuerpo';
            gap: 1.5rem clamp(2rem, 5vw, 4rem);
        }

        .encimado {
            margin-top: -9rem;
        }
    }
</style>
