<script lang="ts">
	import { authClient } from '#lib/auth/auth-client.ts';
	import { goto } from '$app/navigation';
	const session = authClient.useSession();

    let email = $state('');
    let password = $state('');
    let name = $state('');
    let loading = $state(false);
    let errorMsg = $state('');

    async function handleSignUp(event: SubmitEvent){
        event.preventDefault();
        loading = true;

        const { data, error } = await authClient.signUp.email({
            email, password, name
        });

        loading = false;

        if(!data){
            errorMsg = error?.message ?? 'no es posible crear tu cuenta :(';
            return;
        }

        await goto ("/");

        errorMsg = "";
    }



</script>

<form onsubmit={handleSignUp}>
  <input bind:value={name} placeholder="Nombre" required />
  <input type="email" bind:value={email} placeholder="Correo" required />
  <input type="password" bind:value={password} placeholder="Contraseña" minlength="8" required />

  <button disabled={loading}>{loading ? "Creando..." : "Crear cuenta"}</button>
  {#if errorMsg}<p>{errorMsg}</p>{/if}
</form>
