<script setup lang="ts">
// import {pageData} from '@/api/home'
import {useCounterStoreRefs} from '@/stores/counter'
import * as THREE from 'three'
const counterStore = useCounterStoreRefs()
console.log(counterStore.count.value)
function handleClick() {
	counterStore.increment()
	console.log(counterStore.count.value)
}
 console.log(THREE.Scene);
onMounted(() => {
	// pageData()
})
</script>

<template>
	<div class="app mr-20px bg-red">欢迎</div>
	<el-button @click="handleClick">增加</el-button>
  <router-view></router-view>
</template>

<style scoped lang="scss">
.app {
}
</style>
