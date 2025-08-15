import * as THREE from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

export interface ModelConfig {
	url: string // 模型文件位置
	position?: THREE.Vector3 // 模型位置
	rotation?: THREE.Euler // 模型旋转
	scale?: THREE.Vector3 // 模型缩放
	name?: string // 模型名称
}
export interface LoadedModel {
	scene: THREE.Group // 加载的模型场景
	mixer: THREE.AnimationMixer | null // 动画混合器
	action: THREE.AnimationAction | null // 动画动作
	name: string // 模型名称
}
let loader: GLTFLoader | null = null // GLTF加载器
export function loadModel(
	config: ModelConfig,
	onProgress?: (event: ProgressEvent) => void
): Promise<LoadedModel> {
	return new Promise((resolve, reject) => {
		if (!loader) loader = new GLTFLoader()
		const {url, position, rotation, scale, name} = config
		loader.load(
			url,
			(gltf: THREE.GLTF) => {
				const scene = gltf.scene
				const animations = gltf.animations
				scene.name = name
				scene.position.copy(position || new THREE.Vector3(0, 0, 0))
				scene.rotation.copy(rotation || new THREE.Euler(0, 0, 0))
				scene.scale.copy(scale || new THREE.Vector3(1, 1, 1))
				let mixer: THREE.AnimationMixer | null = null
				let action: THREE.AnimationAction | null = null
				if (animations?.length) {
					mixer = new THREE.AnimationMixer(scene)
					const clip = animations[0]
					action = mixer.clipAction(clip)
					action.play()
				}
				const result: LoadedModel = {
					scene,
					mixer,
					action,
					name: name || 'model'
				}
				resolve(result)
			},
			onProgress,
			(error: THREE.error) => {
				console.error('模型加载失败:', error)
				reject(error)
			}
		)
	})
}
