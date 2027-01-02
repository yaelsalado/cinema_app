<script lang="ts">
	import { authClient } from '#lib/auth/auth-client.ts';
	import { goto } from '$app/navigation';

    let email = $state('');
    let password = $state('');
    let name = $state('');
    let loading = $state(false);
    let errorMsg = $state('');
    let toggle = $state(false);
    let verPassword = $state(false);

    // Better Auth responde en inglés: aquí traducimos los errores más comunes
    const mensajes: Record<string, string> = {
        INVALID_EMAIL_OR_PASSWORD: 'El correo o la contraseña no son correctos.',
        INVALID_EMAIL: 'Escribe un correo válido.',
        USER_ALREADY_EXISTS: 'Ya existe una cuenta con ese correo.',
        USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'Ya existe una cuenta con ese correo.',
        PASSWORD_TOO_SHORT: 'La contraseña debe tener al menos 8 caracteres.',
        PASSWORD_TOO_LONG: 'La contraseña es demasiado larga.'
    };

    async function handleSignUp(event: SubmitEvent){
        event.preventDefault();
        errorMsg = "";
        loading = true;

        const { data, error } = await authClient.signUp.email({
            email, password, name
        });

        loading = false;

        if(!data){
            errorMsg = mensajes[error?.code ?? ''] ?? 'No fue posible crear tu cuenta. Inténtalo de nuevo.';
            return;
        }

        await goto ("/");
    }

    async function handleSignIn(event: SubmitEvent){
        event.preventDefault();
        errorMsg = "";
        loading = true;

        const {data, error} = await authClient.signIn.email({
            email: email,
            password: password,
            rememberMe: true,
            callbackURL: '/'
        })

        loading = false;

        if(!data){
            errorMsg = mensajes[error?.code ?? ''] ?? 'No fue posible iniciar sesión. Inténtalo de nuevo.';
            return;
        }


    }

    function handleToggle(){
        toggle = (!toggle);
        errorMsg = "";
        verPassword = false;
    }


</script>

<svelte:head>
    <title>{toggle ? 'Ingresa' : 'Regístrate'} | Raccord</title>
</svelte:head>

<main class:reverse ={toggle} class = "auth">

    <form class = "formulario" onsubmit={toggle? handleSignIn :handleSignUp} aria-busy={loading}>
        <h1>{toggle ? 'INGRESA' : 'REGÍSTRATE'}</h1>

        <div class = "campo">
            <label for="email">Correo</label>
            <input
                id="email"
                type="email"
                bind:value={email}
                placeholder="tu@correo.com"
                autocomplete="email"
                required
            />
        </div>

        <div class = "campo">
            <label for="password">Contraseña</label>
            <div class = "password">
                <input
                    id="password"
                    type={verPassword ? 'text' : 'password'}
                    bind:value={password}
                    minlength="8"
                    autocomplete={toggle ? 'current-password' : 'new-password'}
                    autocapitalize="none"
                    spellcheck="false"
                    aria-describedby={toggle ? undefined : 'password-ayuda'}
                    required
                />
                <button
                    type="button"
                    class = "ver"
                    aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    onclick={() => (verPassword = !verPassword)}
                >
                    {verPassword ? 'Ocultar' : 'Mostrar'}
                </button>
            </div>
            {#if !toggle}
                <small id="password-ayuda">Mínimo 8 caracteres</small>
            {/if}
        </div>

        {#if !toggle}
            <div class = "campo">
                <label for="name">Nombre de usuario</label>
                <input id="name" bind:value={name} autocomplete="username" required />
            </div>
        {/if}

        {#if errorMsg}<p class = "error" role="alert">{errorMsg}</p>{/if}

        <button class = "create" disabled={loading}>
            {#if toggle}
                {loading ? 'Ingresando...' : 'Ingresar'}
            {:else}
                {loading ? 'Creando...' : 'Crear cuenta'}
            {/if}
        </button>

        <button type="button" class = "toggle" onclick={handleToggle} disabled={loading}>
            {toggle ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Ingresa'}
        </button>
    </form>

    <section class = "color">
        <p>
            Raccord
        </p>
    </section>

</main>

<style>
    .auth{
        --vino: rgb(105, 9, 9);
        --ancho-form: 40%;

        display: flex;
        flex-direction: row;
        min-height: 100vh;
        min-height: 100dvh;
        overflow-x: clip;
        background-color: white;
    }

    .formulario{
        padding: 2rem 1.5rem;
        width: var(--ancho-form);
        flex-shrink: 0;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 1.25rem;
        transition: transform 0.5s ease;
    }

    /* Centra el contenido y evita que se estire en pantallas grandes */
    .formulario > *{
        width: 100%;
        max-width: 24rem;
        align-self: center;
    }

    .color{
        display: flex;
        background-color: var(--vino);
        color: white;
        width: calc(100% - var(--ancho-form));
        border-radius: 1rem 0 0 1rem;
        justify-content: center;
        align-items: center;
        font-size: clamp(3rem, 8vw, 6rem);
        font-weight: bolder;
        font-style: italic;
        /* Pasa por encima del formulario al cambiar de lado */
        z-index: 1;
        transition: transform 0.5s ease, border-radius 0.5s ease;
    }

    /* Cada lado se mueve el ancho del otro (40% y 60%) */
    .auth.reverse .formulario {
        transform: translateX(150%);
    }

    .auth.reverse .color {
        transform: translateX(-66.6667%);
        border-radius: 0 1rem 1rem 0;
    }

    .formulario h1{
        text-align: center;
        margin-bottom: 0.75rem;
        font-weight: bolder;
        font-size: 2rem;
        line-height: 1.2;
    }

    .campo{
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
    }

    .campo label{
        font-size: 0.875rem;
        font-weight: 600;
    }

    .campo small{
        color: #666;
        font-size: 0.8125rem;
    }

    .formulario input{
        width: 100%;
        min-height: 3rem;
        padding: 0.5rem 1rem;
        border-radius: 1rem;
        border: 1px solid #8c8c8c;
        outline: none;
        font-size: 1rem; /* menos de 16px hace zoom en iPhone */
        transition: border-color 0.15s, box-shadow 0.15s;
    }

    .formulario input::placeholder{
        color: #767676;
    }

    .formulario input:focus {
        border-color: crimson;
        box-shadow: 0 0 0 3px rgba(220, 20, 60, 0.25);
    }

    .password{
        position: relative;
    }

    .formulario .password input{
        padding-right: 5.5rem;
    }

    .ver{
        position: absolute;
        inset: 0 0.25rem 0 auto;
        padding: 0 0.75rem;
        border-radius: 0.75rem;
        color: var(--vino);
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
    }

    .error{
        padding: 0.75rem 1rem;
        border-radius: 1rem;
        background-color: rgba(220, 20, 60, 0.08);
        color: var(--vino);
        font-size: 0.875rem;
    }

    .formulario .create{
        background-color: crimson;
        color: white;
        border-radius: 1rem;
        width: 100%;
        min-height: 3rem;
        padding: 0.5rem 1rem;
        font-weight: 700;
        cursor: pointer;
        transition: background-color 0.15s;
    }

    .formulario .create:hover:not(:disabled){
        background-color: #b81033;
    }

    .formulario .create:active:not(:disabled){
        background-color: var(--vino);
    }

    .formulario button:disabled{
        opacity: 0.6;
        cursor: not-allowed;
    }

    .formulario button:focus-visible{
        outline: 3px solid var(--vino);
        outline-offset: 2px;
    }

    .formulario .toggle{
        color: var(--vino);
        font-size: 0.875rem;
        text-decoration: underline;
        text-underline-offset: 3px;
        cursor: pointer;
        align-self: center;
        width: fit-content;
        min-height: 2.75rem;
        padding: 0 0.75rem;
        border-radius: 0.5rem;
    }

    .formulario .toggle:hover:not(:disabled){
        color: crimson;
    }

    /* Celular y tablet: la marca arriba y el formulario debajo */
    @media (max-width: 800px) {
        .auth{
            flex-direction: column;
        }

        .formulario{
            width: 100%;
            justify-content: flex-start;
        }

        .color,
        .auth.reverse .color{
            order: -1;
            width: 100%;
            min-height: 9rem;
            border-radius: 0 0 1rem 1rem;
            transform: none;
        }

        .auth.reverse .formulario{
            transform: none;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .formulario,
        .color{
            transition: none;
        }
    }

</style>
