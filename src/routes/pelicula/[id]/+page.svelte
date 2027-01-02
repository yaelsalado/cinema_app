<script lang="ts">
    import type { PageProps } from './$types';
    import { enhance } from '$app/forms';
    import Dial from "#lib/assets/Dial.svelte"

    // Solo los campos de TMDB que usa esta página
    interface Pelicula {
        id: number;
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

    let { data, form }: PageProps = $props();

    // Lo que ya está guardado en la BD (null si no ha calificado)
    const guardada = $derived(data.calificacion);

    // Lo que el usuario edita. Empieza con lo guardado y se
    // actualiza solo al cambiar de película o al guardar.
    let cal = $derived(Number(guardada?.score_usuario ?? 0));
    let resena = $derived(guardada?.resena_usuario ?? '');

    let enviando = $state(false);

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

    <section class="mi-calificacion">
        <h2>Tu calificación</h2>

        {#if data.user}
            <!-- Ver: lo que está guardado en la BD -->
            <div class="guardada" aria-live="polite">
                {#if guardada}
                    <p class="calificacion">
                        <span aria-hidden="true">★</span>
                        <strong>{Number(guardada.score_usuario)}</strong><span class="maximo">/10</span>
                    </p>
                    {#if guardada.resena_usuario}
                        <p class="resena">{guardada.resena_usuario}</p>
                    {/if}
                {:else}
                    <p class="datos">Todavía no calificas esta película.</p>
                {/if}
            </div>

            <!-- Agregar o cambiar -->
            <form
                class="panel"
                method="POST"
                action="?/calificar"
                {@attach enhance(() => {
                    enviando = true;

                    return async ({ update }) => {
                        await update({ reset: false });
                        enviando = false;
                    };
                })}
            >
                <div class="columna-dial">
                    <Dial bind:value={cal} />
                    <!-- El dial no es un input: este campo manda su valor -->
                    <input type="hidden" name="calificacion" value={cal} />
                    <p class="ayuda">Gira el dial para calificar</p>
                </div>

                <div class="columna-resena">
                    <label for="resena">Reseña <span class="opcional">(opcional)</span></label>
                    <textarea
                        id="resena"
                        name="resena"
                        rows="5"
                        placeholder="¿Qué te pareció?"
                        bind:value={resena}
                    ></textarea>

                    {#if form?.error}
                        <p class="error" role="alert">{form.error}</p>
                    {/if}

                    <button class="boton" disabled={enviando || cal < 1}>
                        {#if enviando}
                            Guardando…
                        {:else if guardada}
                            Actualizar calificación
                        {:else}
                            Guardar calificación
                        {/if}
                    </button>
                </div>
            </form>
        {:else}
            <div class="panel invitado">
                <p>Inicia sesión para calificar esta película y escribir tu reseña.</p>
                <a class="boton" href="/log-signin">Iniciar sesión</a>
            </div>
        {/if}
    </section>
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

    /* ---------- Tu calificación ---------- */
    .mi-calificacion {
        display: grid;
        gap: 1rem;
        max-width: 72rem;
        margin: 2.5rem auto 0;
        padding: 0 var(--margen);
    }

    .mi-calificacion h2 {
        margin: 0;
        padding-bottom: 0.5rem;
        border-bottom: 3px solid var(--rojo);
        font-size: clamp(1.5rem, 3vw, 2rem);
        font-weight: 800;
        line-height: 1.1;
        text-transform: uppercase;
    }

    .guardada {
        display: grid;
        gap: 0.5rem;
    }

    .guardada .calificacion strong {
        font-size: 1.75rem;
        font-weight: 800;
    }

    .resena {
        max-width: 62ch;
        line-height: 1.7;
        white-space: pre-line; /* respeta los saltos de línea */
        overflow-wrap: anywhere;
    }

    .panel {
        display: grid;
        gap: 1.5rem;
        padding: clamp(1.25rem, 4vw, 2.5rem);
        border: 1px solid var(--crema-oscuro);
        border-radius: 8px;
        background: #fffaf0; /* un poco más claro que la crema */
    }

    .columna-dial {
        display: grid;
        gap: 0.25rem;
        justify-items: center;
        align-content: center;
    }

    .ayuda,
    .opcional {
        color: var(--texto-suave);
        font-size: 0.875rem;
        font-weight: 400;
    }

    .columna-resena {
        display: grid;
        gap: 0.75rem;
        align-content: center;
        min-width: 0;
    }

    .invitado {
        justify-items: start;
        gap: 1rem;
    }

    label {
        font-weight: 700;
    }

    textarea {
        box-sizing: border-box;
        width: 100%;
        min-height: 8rem;
        padding: 0.75rem 1rem;
        border: 1px solid #a08a7c;
        border-radius: 8px;
        background: white;
        color: var(--texto);
        font: inherit; /* 16px: evita el zoom en iPhone */
        line-height: 1.6;
        resize: vertical;
    }

    textarea::placeholder {
        color: var(--texto-suave);
    }

    textarea:focus {
        border-color: var(--rojo);
        outline: none;
        box-shadow: 0 0 0 3px rgb(179 20 28 / 0.2);
    }

    .boton {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 48px;
        padding: 0 1.5rem;
        border: none;
        border-radius: 8px;
        background: var(--rojo);
        color: var(--crema);
        font: inherit;
        font-weight: 700;
        text-decoration: none;
        cursor: pointer;
        transition: background-color 0.15s;
    }

    .boton:hover:not(:disabled) {
        background: #8f1016;
    }

    .boton:disabled {
        background: var(--crema-oscuro);
        color: var(--texto-suave);
        cursor: not-allowed;
    }

    .boton:focus-visible {
        outline: 3px solid var(--rojo);
        outline-offset: 2px;
    }

    .error {
        color: var(--rojo);
        font-weight: 700;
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

        /* Dial a la izquierda y reseña a la derecha */
        form.panel {
            grid-template-columns: auto 1fr;
            gap: clamp(2rem, 5vw, 4rem);
        }

        .columna-resena .boton {
            justify-self: start;
        }
    }
</style>