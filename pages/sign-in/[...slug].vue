<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
</script>

<template>
  <div class="max-w-md mx-auto mt-12">
    <SignIn />
  </div>
</template>
