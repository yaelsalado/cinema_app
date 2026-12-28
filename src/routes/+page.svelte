<script lang="ts">
    import type { PageData } from './$types';

    let { data }: { data: PageData } = $props();

    // Tipo de una sola película, sacado de lo que ya devuelve tu load()
    type Pelicula = PageData['peliculasCartelera'][number];
</script>

<!-- Bloque reutilizable: un título y su fila de películas -->
{#snippet filaPeliculas(titulo: string, peliculas: Pelicula[], mensajeVacio: string)}
    <section class="seccion">
        <h2>{titulo}</h2>

        {#if peliculas.length > 0}
            <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
            <div class="fila" role="region" aria-label={titulo} tabindex="0">
                {#each peliculas as pelicula (pelicula.id_tmdb)}
                    <a href="/pelicula/{pelicula.id_tmdb}" class="tarjeta">
                        {#if pelicula.poster_url}
                            <img
                                class="poster"
                                src={pelicula.poster_url}
                                alt="Póster de {pelicula.nombre_pelicula}"
                                loading="lazy"
                            />
                        {:else}
                            <div class="poster sin-poster">Sin póster</div>
                        {/if}

                        <h3>{pelicula.nombre_pelicula}</h3>
                        <p class="anio">{pelicula.anio_pelicula}</p>
                    </a>
                {/each}
            </div>
        {:else}
            <p class="vacio">{mensajeVacio}</p>
        {/if}
    </section>
{/snippet}

<main class="main-page">
    {@render filaPeliculas('Cartelera', data.peliculasCartelera, 'No hay películas en cartelera.')}
    {@render filaPeliculas('Tendencias', data.peliculasTendencias, 'No hay películas en tendencia.')}
</main>

<style>
    .main-page {
        /* Colores: cámbialos aquí y se actualiza toda la página */
        --rojo: #b3141c;
        --crema: #fbf3e0;
        --crema-oscuro: #eddfc0;
        --texto: #2b1713;
        --texto-suave: #755b50;

        /* Espacio a los lados: 16px en celular, hasta 64px en escritorio */
        --margen: clamp(1rem, 5vw, 4rem);

        min-height: 100vh;
        padding: 2.5rem 0;
        box-sizing: border-box;
        background: var(--crema);
        color: var(--texto);
    }

    .seccion {
        margin-bottom: 3rem;
    }

    h2 {
        margin: 0 var(--margen) 1.25rem;
        padding-bottom: 0.5rem;
        border-bottom: 3px solid var(--rojo);
        color: var(--rojo);
        font-size: clamp(1.75rem, 4vw, 2.5rem);
        font-weight: 800;
        line-height: 1.1;
        text-transform: uppercase;
    }

    /* Fila que se desliza hacia los lados */
    .fila {
        display: flex;
        gap: 1.25rem;
        overflow-x: auto;
        padding: 0.25rem var(--margen) 1rem;
        scroll-snap-type: x proximity;
        scroll-padding-left: var(--margen);
        scrollbar-width: thin;
        scrollbar-color: var(--rojo) var(--crema-oscuro);
    }

    .fila:focus-visible {
        outline: 3px solid var(--rojo);
        outline-offset: -3px;
    }

    .tarjeta {
        flex: 0 0 clamp(140px, 18vw, 200px);
        scroll-snap-align: start;
    }

    .poster {
        display: block;
        width: 100%;
        aspect-ratio: 2 / 3;
        object-fit: cover;
        border-radius: 8px;
        background: var(--crema-oscuro);
    }

    .sin-poster {
        display: grid;
        place-items: center;
        color: var(--texto-suave);
        font-size: 0.9rem;
    }

    h3 {
        margin: 0.75rem 0 0.25rem;
        font-size: 1rem;
        font-weight: 700;
        line-height: 1.3;

        /* Máximo 2 líneas; si el título es más largo, termina en "..." */
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        overflow: hidden;
    }

    .anio {
        margin: 0;
        color: var(--texto-suave);
        font-size: 0.9rem;
    }

    .vacio {
        margin: 0 var(--margen);
        color: var(--texto-suave);
    }
</style>