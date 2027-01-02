<script lang="ts">
    let { value = $bindable(0) }: {
        value?: number;
    } = $props();

    const MIN = 0;
    const MAX = 10;
    const STEP = 0.5;
    const RECORRIDO = 270; // grados que recorre el dial

    let progreso = $derived((value - MIN) / (MAX - MIN)); // de 0 a 1
    let angulo = $derived(progreso * RECORRIDO - RECORRIDO / 2); // de -135 a 135

    // Una marca por cada punto entero: 0, 1, 2... 10
    const marcas = Array.from({ length: MAX - MIN + 1 }, (_, i) => ({
        valor: MIN + i,
        grados: (i / (MAX - MIN)) * RECORRIDO - RECORRIDO / 2
    }));

    function actualizar(e: PointerEvent) {
        const dial = e.currentTarget as HTMLElement;
        const rect = dial.getBoundingClientRect();

        // Distancia del puntero al centro
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);

        // Ángulo en grados: 0 es arriba, positivo hacia la derecha
        let grados = Math.atan2(dx, -dy) * (180 / Math.PI);

        // Limitar entre -135 y 135
        grados = Math.max(-RECORRIDO / 2, Math.min(RECORRIDO / 2, grados));

        // Convertir el ángulo a valor y redondear al step
        const nuevo = MIN + ((grados + RECORRIDO / 2) / RECORRIDO) * (MAX - MIN);
        value = Math.round(nuevo / STEP) * STEP;
    }

    function empezar(e: PointerEvent) {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        actualizar(e);
    }

    function mover(e: PointerEvent) {
        const dial = e.currentTarget as HTMLElement;
        if (dial.hasPointerCapture(e.pointerId)) actualizar(e);
    }
</script>

<div class="dial" role="presentation" onpointerdown={empezar} onpointermove={mover}>
    <svg viewBox="0 0 100 100" aria-hidden="true">
        <!-- Fondo -->
        <circle class="fondo" cx="50" cy="50" r="40" pathLength="360"
            stroke-dasharray="{RECORRIDO} 360" transform="rotate(135 50 50)" />

        <!-- Progreso (en 0 no se dibuja) -->
        {#if value > MIN}
            <circle class="progreso" cx="50" cy="50" r="40" pathLength="360"
                style:stroke-dasharray="{progreso * RECORRIDO} 360" transform="rotate(135 50 50)" />
        {/if}

        <!-- Marcas -->
        {#each marcas as marca (marca.valor)}
            <line class={['marca', value > MIN && marca.valor <= value && 'activa']}
                x1="50" y1="19" x2="50" y2="22" transform="rotate({marca.grados} 50 50)" />
        {/each}

        <!-- Perilla -->
        <circle class="perilla" cx="50" cy="10" r="6" style:transform="rotate({angulo}deg)" />
    </svg>

    <div class={['valor', value === MIN && 'sin-valor']} aria-hidden="true">
        <span class="numero">{value === MIN ? '–' : value}</span>
        <span class="maximo">de {MAX}</span>
    </div>

    <input
        type="range"
        min={MIN}
        max={MAX}
        step={STEP}
        bind:value
        aria-label="Calificación"
        aria-valuetext={value === MIN ? 'Sin calificar' : `${value} de ${MAX}`}
    />
</div>

<style>
    .dial {
        /* Usa los colores de la página; si no existen, estos de respaldo */
        --acento: var(--rojo, #b3141c);
        --pista: var(--crema-oscuro, #eddfc0);
        --suave: var(--texto-suave, #755b50);

        position: relative;
        width: 200px;
        height: 200px;
        border-radius: 50%;
        cursor: grab;
        touch-action: none; /* evita el scroll al arrastrar en celular */
        user-select: none;
    }

    .dial:active {
        cursor: grabbing;
    }

    .dial:has(input:focus-visible) {
        outline: 3px solid var(--acento);
        outline-offset: 2px;
    }

    svg {
        display: block;
        overflow: visible;
    }

    .fondo, .progreso {
        fill: none;
        stroke-width: 6;
        stroke-linecap: round;
    }

    .fondo { stroke: var(--pista); }

    .progreso {
        stroke: var(--acento);
        transition: stroke-dasharray 0.15s ease-out;
    }

    .marca {
        stroke: var(--suave);
        stroke-width: 1;
        stroke-linecap: round;
        opacity: 0.45;
    }

    .marca.activa {
        stroke: var(--acento);
        opacity: 1;
    }

    .perilla {
        fill: white;
        stroke: var(--acento);
        stroke-width: 3;
        transform-origin: 50px 50px; /* gira alrededor del centro */
        transition: transform 0.15s ease-out, stroke-width 0.15s;
    }

    .dial:hover .perilla,
    .dial:active .perilla {
        stroke-width: 4;
    }

    .valor {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        pointer-events: none;
    }

    .numero {
        color: var(--acento);
        font-size: 3.25rem;
        font-weight: 800;
        line-height: 1;
        font-variant-numeric: tabular-nums; /* el número no baila al girar */
    }

    .sin-valor .numero {
        color: var(--suave);
    }

    .maximo {
        margin-top: 0.25rem;
        color: var(--suave);
        font-size: 0.875rem;
    }

    input {
        position: absolute;
        inset: 0;
        margin: 0;
        opacity: 0;
        pointer-events: none;
    }

    @media (prefers-reduced-motion: reduce) {
        .progreso, .perilla {
            transition: none;
        }
    }
</style>
