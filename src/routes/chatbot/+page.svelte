<script>
    import Dial from "#lib/assets/Dial.svelte"
    import { onMount } from "svelte";

    let calificacion = $state(0);

    onMount(() => {
        const save = localStorage.getItem('calificacion');

        if(save !== null && save !== '0'){
            calificacion = Number(save);
        }

        $effect(() => {
            localStorage.setItem('calificacion', String(calificacion));
        })

    });
</script>

<Dial bind:value={calificacion}/>