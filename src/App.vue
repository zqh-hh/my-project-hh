<script setup lang="ts">
</script>

<template>
  <!-- App 只作为路由容器，启动后直接由路由控制到登录页 -->
  <router-view />
</template>

<style scoped>
/* 保证路由页面可以占满全屏 */
:global(body, #app) {
  margin: 0;
  padding: 0;
  height: 100%;
  }

:global(#app) {
  min-height: 100vh;
}
</style>
