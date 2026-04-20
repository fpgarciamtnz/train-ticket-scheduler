<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
await navigateTo('/sign-in', { replace: true })
</script>
