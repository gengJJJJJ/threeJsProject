<script setup lang="ts">
import * as THREE from 'three'
import { OrbitControls,MapControls  } from 'three/addons/controls/OrbitControls.js';
//引入性能监视器stats.js
import Stats from 'three/addons/libs/stats.module.js';
import { GUI } from 'three/addons/libs/lil-gui.module.min.js';
import roadBgUrl from '@/assets/image2.png';
import { loadModel , type LoadedModel} from '@/utils/modelLoader.ts'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
// 引入渲染器通道RenderPass
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
// 引入OutlinePass通道
import { OutlinePass } from 'three/addons/postprocessing/OutlinePass.js';


/***** 三维场景 ****/
const scene = new THREE.Scene()
/***** 创建几何体 ****/
/** 几何体类型
 * 立方体：BoxGeometry
 * 球体：SphereGeometry
 * 圆柱：CylinderGeometry
 * 矩形平面：PlaneGeometry
 * 圆形平面：CircleGeometry
 * 圆锥：ConeGeometry
 * 缓冲几何形状(自定义)：BufferGeometry
 */
const boxGeometry = new THREE.BoxGeometry(10,10,10)
const sphereGeometry = new THREE.SphereGeometry(5)
const cylinderGeometry = new THREE.CylinderGeometry(5,5,10)
const planeGeometry = new THREE.PlaneGeometry(10,5)
const circleGeometry = new THREE.CircleGeometry(5,10)
const coneGeometry = new THREE.ConeGeometry(5,10)
const bufferGeometry = new THREE.BufferGeometry()
// 设置几何体顶点
const vertices = new Float32Array([
  0,0,0,
  5,0,0,
  5,10,0,
  0,0,0,
  5,10,0,
  0,10,0
])
// 创建缓冲区对象
const attribute = new THREE.BufferAttribute(vertices,3)
bufferGeometry.attributes.position = attribute

/** 几何体动作 - 本质是改变顶点位置
 * scale - 缩放
 * translate - 平移
 * rotateX - 绕X轴旋转
 * rotateY - 绕Y轴旋转
 * rotateZ - 绕Z轴旋转
 * center - 居中
 */
boxGeometry.scale(0.1,0.1,0.1) // xyz三个方向都放大2倍
sphereGeometry.translate(5,0,0) // 沿X轴平移50个单位
cylinderGeometry.rotateX(Math.PI / 4) // 绕X轴旋转45度
planeGeometry.rotateY(Math.PI / 4) // 绕Y轴旋转45度
coneGeometry.rotateZ(Math.PI / 4) // 绕Z轴旋转45度
bufferGeometry.center() // 将几何体中心点移动到原点

/***** 创建材质 ****/
/** 材质类型
 * 基础材质 - MeshBasicMaterial 不受光照影响
 * Lambert材质 - MeshLambertMaterial 受光照影响，漫反射
 * Phong材质 - MeshPhongMaterial 受光照影响，具有高光效果
 * Points点材质 - PointsMaterial 点模型材质
 * Line线材质 - LineBasicMaterial 线模型材质
 * MeshStandardMaterial - 物理材质，更加真实
 * MeshPhysicalMaterial - 物理材质，更加真实，支持反射和折射
 * SpriteMaterial - 精灵材质
 */

// 创建纹理加载器
const textLoader = new THREE.TextureLoader()
const texture = textLoader.load(roadBgUrl)

// 环境贴图
const textureCube = new THREE.CubeTextureLoader().setPath('/src/assets/img')
  .load([
    'image2.png', 'image2.png',
    'grassland.png', 'sky.png',
    'sky.png', 'sky.png'
  ])
const basic = new THREE.MeshBasicMaterial({
  // color:0x00ff00,
  side:THREE.DoubleSide, // FrontSide: 前面可见，BackSide: 背面可见， DoubleSide: 双面可见
  map:texture,
  transparent:true, // 透明
})
const lambert = new THREE.MeshLambertMaterial({
  color:0xff00ff,
  wireFrame:true // 线模式渲染mesh对应的三角形数据
})
const phong = new THREE.MeshPhongMaterial({
  color:0x0000ff,
  shininess:50,
  specular:0x444444,
  transparent:true, // 透明
  opacity:0.5, // 透明度
})
const uvs = new Float32Array([
  0,0, // 图片左下角
  1,0, // 图片右下角
  1,1, // 图片右上角
  0,1 // 图片左上角
])
planeGeometry.attributes.uv = new THREE.BufferAttribute(uvs,2)
const points = new THREE.PointsMaterial({
  color:0xff0000,
  size:10 // 点对象像素尺寸
})
const line = new THREE.LineBasicMaterial({color:0xffff00})
const rain = new THREE.TextureLoader().load('/src/assets/img/rain.png')
const sprite = new THREE.SpriteMaterial({ 
  map: rain,
})
// function(texture:THREE.Texture){
//   basic.map = texture // 设置纹理贴图
// },
// undefined,function(err:Error){
//   console.error('纹理加载失败:', err);
// })

// 添加一个辅助网格地面
const gridHelper = new THREE.GridHelper(300, 25, 0x004444, 0x004444);
scene.add(gridHelper) // 将辅助网格添加到场景中

/***** 创建模型 ****/
/** 模型类型
 * Mesh - 网格模型
 * Points - 点模型
 * Line - 线模型
 * LineLoop - 闭合线模型
 * LineSegments - 线段模型
 * Sprite - 精灵模型
 */
const boxMesh = new THREE.Mesh(boxGeometry,lambert)
const sphereMesh = new THREE.Mesh(sphereGeometry,basic)
const cylinderMesh = new THREE.Mesh(cylinderGeometry,phong)
const planeMesh = new THREE.Mesh(planeGeometry,basic)
const circleMesh = new THREE.Mesh(circleGeometry,basic)
const coneMesh = new THREE.Mesh(coneGeometry,lambert)
const bufferMesh = new THREE.Mesh(bufferGeometry,lambert)
const pointsMesh = new THREE.Points(boxGeometry,points)
const lineMesh = new THREE.Line(boxGeometry,line)
const lineLoop = new THREE.LineLoop(boxGeometry,line)
const lineSegments = new THREE.LineSegments(boxGeometry,line)
const cloneMesh = boxMesh.clone() // 克隆模型，和原来的模型共享材质和几何体
/** 模型属性
 * name - 名称
 * position - 位置
 * scale - 缩放
 * rotation - 旋转
 * quaternion - 四元数旋转
 * visible - 是否可见
 */
boxMesh.name = '立方体'
boxMesh.castShadow = true
boxMesh.receiveShadow = true
boxMesh.position.set(2,5,0)
sphereMesh.position.set(20,0,0)
cylinderMesh.position.copy(sphereMesh.position) // 复制球体位置
cylinderMesh.position.x += 20
planeMesh.position.set(60,25,0)
planeMesh.scale.set(0.5,0.5,0.2)
circleMesh.position.set(80,25,0)
coneMesh.position.set(90,25,0)
bufferMesh.position.set(0,20,0)
pointsMesh.position.set(10,20,0)
lineMesh.position.set(24,20,0)
lineLoop.position.set(38,20,0)
lineSegments.position.set(50,20,0)
cloneMesh.position.y = 20
const euler = new THREE.Euler(Math.PI / 4,0,Math.PI / 2)
scene.add(euler) // 添加欧拉角辅助对象

// 创建组
const group = new THREE.Group()
group.name = '常见立方体组'
group.add(boxMesh)
group.add(sphereMesh,cylinderMesh)
const group1 = new THREE.Group()
group1.name = '移除组'
group1.add(coneMesh,bufferMesh,pointsMesh)
group1.remove(coneMesh) // 从组中移除圆锥模型
group1.visible = false

// sprite模拟下雨
const rainGroup = new THREE.Group()
rainGroup.name = '雨滴组'
for (let i = 0; i < 160; i++) {
  const rainSprite = new THREE.Sprite(sprite)
  const x = 1000 * (Math.random() - 0.5)
  const y = 600 * (Math.random())
  const z = 1000 * (Math.random() -  0.5)
  rainSprite.scale.set(50,50,1)
  rainSprite.position.set(x,y,z)
  rainGroup.add(rainSprite)
}
const clock = new THREE.Clock()
function loop (){
  const t = clock.getDelta()
  rainGroup.children.forEach(item=>{
    item.position.y -= t * 60
    if(item.position.y<0){
      item.position.y = 600
    }
  })
}
// 将模型添加到场景中
scene.add(rainGroup)
scene.add(group)
scene.add(group1)
scene.add(coneMesh)
scene.add(planeMesh)
scene.add(circleMesh)
scene.add(bufferMesh)
scene.add(pointsMesh)
scene.add(lineMesh)
scene.add(lineLoop)
scene.add(lineSegments)
scene.add(cloneMesh)
// 根据名称获取模型
const nameNode = scene.getObjectByName('常见立方体组')
console.log('获取组模型:', nameNode);
const meshNode = scene.getObjectByName('立方体')
console.log('获取立方体模型:', meshNode);
// 获取世界坐标
const worldPosition = new THREE.Vector3()
boxMesh.getWorldPosition(worldPosition)
console.log('立方体世界坐标:', worldPosition);
console.log('立方体局部坐标:', boxMesh.position);
// 给子对象添加一个局部坐标系
const meshAxesHelper = new THREE.AxesHelper(50)
boxMesh.add(meshAxesHelper)
console.log('所有模型',scene)


/***** 光源 ****/
/** 光源类型
 * AmbientLight - 环境光
 * PointLight - 点光源
 * SpotLight - 聚光灯光源
 * DirectionalLight - 平行光
 */
const pointLight = new THREE.PointLight(0xfffff,1.0)
pointLight.intensity = 1.0 // 光照强度
pointLight.decay = 0 // 设置光源不随距离衰减
pointLight.position.set(2,1,1)
pointLight.castShadow = true 
const ambient = new THREE.AmbientLight(0xffffff, 0.5)
const directionalLight = new THREE.DirectionalLight(0xffffff,1)
directionalLight.position.set(20,30,0)
directionalLight.target = boxMesh
directionalLight.castShadow = true
directionalLight.shadow.camera.left=100
directionalLight.shadow.camera.right = 100
directionalLight.shadow.camera.top = 100
directionalLight.shadow.camera.bottom =  -100
directionalLight.shadow.camera.near = 0.5
directionalLight.shadow.camera.far = 100
// 创建平行光辅助对象
const dirLightHelper = new THREE.DirectionalLightHelper(directionalLight,5,0x404040)
const spotLight = new THREE.SpotLight('#ec7513',1.0)
spotLight.intensity = 1.0
spotLight.angle = Math.PI / 8
spotLight.position.set(10,20,0)

// 将光源添加到场景中
scene.add(ambient)
scene.add(pointLight)
scene.add(directionalLight)
scene.add(dirLightHelper)
scene.add(spotLight)
// 辅助观察坐标系
const axesHelper = new THREE.AxesHelper(150)
scene.add(axesHelper)

// 模型配置
const modelConfig = [
  {
    name: 'brainStem',
    url:'/src/assets/gltf/brainStem/BrainStem.gltf',
    position:{ x: 2, y: 0, z: 0 },
    scale:{ x: 1, y: 1, z: 1 },
  },
  {
    name: 'cesiumMan',
    url:'/src/assets/gltf/cesiumMan/CesiumMan.gltf',
    position:{ x: 5, y: 0, z: 0 },
    scale:{ x: 1, y: 1, z: 1 },
  },
  {
    name: 'demo1',
    url:'/src/assets/gltf/demo/demo1.gltf',
    position:{ x: 10, y: 0, z: 0 },
    scale:{ x: 0.5, y: 0.5, z: 0.5 },
  },
  {
    name: 'build',
    url:'/src/assets/gltf/demo/build.gltf',
    position:{ x: 15, y: 0, z: 0 },
    rotation:{ x: 0, y: Math.PI / 4 , z: 0 },
    scale:{ x: 4, y: 4, z: 4 },
  },
  {
    name: 'build1',
    url:'/src/assets/gltf/demo/build.gltf',
    position:{ x: 15, y: 0, z: 6 },
    scale:{ x: 4, y: 4, z: 4 },
  },
  {
    name: 'build2',
    url:'/src/assets/gltf/demo/build.gltf',
    position:{ x: 15, y: 0, z: 12 },
    scale:{ x: 4, y: 4, z: 4 },
  },
  {
    name: 'demo2',
    url:'/src/assets/gltf/demo/demo2.glb',
    position:{ x: 5, y: 2, z: 0 },
    scale:{ x: 0.5, y: 0.5, z: 0.5 },
  },
  {
    name: 'barrel',
    url:'/src/assets/gltf/barrel/Barrel_02_4k.gltf',
    position:{ x: 5, y: 2, z: 0 },
    scale:{ x: 0.5, y: 0.5, z: 0.5 },
  },
]
// 存储所有已加载的模型
const loadedModels: Record<string,LoadedModel> = {}
const loadingPromise = modelConfig.map((config)=>{
 return loadModel(config,(event)=>{
    console.log(`模型 ${config.name} 加载进度:`, event.loaded / event.total * 100 + '%');
  })
})
// 加载所有模型
Promise.all( loadingPromise).then(models=>{   
  console.log('所有模型加载完成:', models);
  models.forEach((model)=>{
  if(model.name === 'build2'){
    spotLight.target = model.scene
    const spotLightHelper = new THREE.SpotLightHelper(spotLight,0xffffff)
    scene.add(spotLightHelper)
      model.scene.traverse((child:THREE.Mesh) => {    
        // 模型边界线
        if(child.isMesh){
          child.material = new THREE.MeshLambertMaterial({
            color:0x004444,
            transparent:true,
            opacity:0.5
          })
          const edges = new THREE.EdgesGeometry(child.geometry)
          const edgesMaterial = new THREE.LineBasicMaterial({
            color:0x00ffff
          })
          const line = new THREE.LineSegments(edges,edgesMaterial)
          child.add(line)
        }
    if (child instanceof THREE.Mesh && child.material) {
      // 设置环境贴图
      if (Array.isArray(child.material)) {
        child.material.forEach((mat:THREE.Material) => {
          mat.envMap = textureCube;
          mat.metalness = 1;
          mat.roughness = 0.5;
          mat.needsUpdate = true;
        });
      } else {
        child.material.envMap = textureCube;
        child.material.metalness = 1;
        child.material.roughness = 0.5;
        child.material.needsUpdate = true;
      }
    }})
  }
  if(model.name === 'brainStem'){
    spotLight.target = model.scene
    const spotLightHelper = new THREE.SpotLightHelper(spotLight,0xffffff)
    scene.add(spotLightHelper)
  }
  scene.add(model.scene)
  scene.traverse((child:THREE.Mesh)=>{
    if(child.isMesh){
      child.castShadow = true
      child.receiveShadow = true
    }
  })
  loadedModels[model.name] = model
  })
  // 包围盒
  const box3 = new THREE.Box3()
  const people = scene.getObjectByName('cesiumMan')  
  box3.expandByObject(people) // 包围盒信息
  const size = new THREE.Vector3()
  box3.getSize(size)  // 具体的长宽高尺寸
  const center = new THREE.Vector3()
  box3.getCenter(center) // 模型中心尺寸
}).catch((error)=>{
    console.error('模型加载失败:', error);
})

const width = window.innerWidth
const height = window.innerWidth

/***** 虚拟投影相机 ****/
/** 相机类型
 * OrthographicCamera - 正投影相机
 * PerspectiveCamera - 透视投影相机
 * CubeCamera - 立方相机
 */
// PerspectiveCamera( fov, aspect, near, far ) 30：视场角度，width/ height：Canvas画布宽高比，1：近裁截面, 3000：远裁截面
const camera = new THREE.PerspectiveCamera(30,width / height,1,3000) 
// const camera = new THREE.OrthographicCamera(30,width / height,1,3000)
// 相机位置
camera.position.set(10,10,10)
// 相机观察目标
camera.lookAt(0,0,0)

const cameraHelper = new THREE.CameraHelper(directionalLight.shadow.camera)
scene.add(cameraHelper)
/***** 渲染器 ****/
const renderer = new THREE.WebGLRenderer({
  antialias:true, // 抗锯齿
  preserveDrawingBuffer:true // 允许把canvas画布上内容下载到本地
})
// 创建后处理对象
const composer = new EffectComposer(renderer)
// 创建一个渲染器通道
const renderPass = new RenderPass(scene,camera)
composer.addPass(renderPass)
const v2 = new THREE.Vector2(width,height)
const outlinePass = new OutlinePass(v2,scene,camera)
outlinePass.selectedObjects = [cylinderMesh,boxMesh]
composer.addPass(outlinePass)
// 设置画布尺寸
renderer.setSize(width, height)
// 设置设备像素比
renderer.setPixelRatio(window.devicePixelRatio)
// 设置背景颜色
renderer.setClearColor(0x444444,0.6)
renderer.shadowMap.enabled = true
//解决加载gltf格式模型纹理贴图和原图不一样问题
renderer.outputEncoding = THREE.sRGBEncoding
// 渲染器渲染
renderer.render(scene,camera)
// 将渲染器的画布添加到页面中
document.body.appendChild(renderer.domElement)
// document.getElementById('webgl')?.appendChild(renderer.domElement)

/***** 创建轨道 ****/
// 设置相机控件轨道控制器
/** 控件属性与方法
 * enablePan - 禁止右键拖拽
 * enableZoom - 禁止缩放
 * enableRotate - 禁止旋转
 * minDistance - 与观察目标点最小距离
 * maxDistance - 与观察目标点最大距离
 * minZoom - 最小缩放值
 * maxZoom - 最大缩放值
 * minPolarAngle - y轴旋转最小值，0（上下旋转范围）
 * maxPolarAngle - y轴旋转最大值，Math.PI（上下旋转范围）
 * target - 观察目标，对应相机的.lookAt()
 * update() - 会执行camera.lookAt(controls.target)
 * getDistance()  - 获取与目标点的距离
 */
const controls = new OrbitControls(camera,renderer.domElement)
// const controls = new MapControls(camera,renderer.domElement)
controls.maxPolarAngle = Math.PI / 2 // 90度，不能看到模型底部 
controls.addEventListener('change',()=>{
  // console.log('Camera position:', camera.position);
})

/***** stats 查看性能 ****/
const stats = new Stats()
stats.setMode(1) // 0: fps, 1: ms 2: mb
document.body.appendChild(stats.domElement)

const obj = {
  x:30,
  y:60,
  z:300,
  color:0x00ffff, // 颜色
  specular:0x1111111,// 高光颜色
  scale:0,
  bool:true,
  antialias:true
}
let movingForward = true;
// 渲染循环
// let angle = 0
// const R = 100
function render (){
  // angle +=0.001
  // camera.position.x = R * Math.cos(angle)
  // camera.position.z = R * Math.sin(angle)
  if (obj.bool) cylinderMesh.rotateX(0.01);
  // 更新所有模型动画
  Object.values(loadedModels).forEach(model=>{    
    if(model.mixer){
      model.mixer.update(0.004)
    }
    if(model.name === 'cesiumMan'){      
      if(movingForward){
        model.scene.position.z += 0.002
        if (model.scene.position.z > 5) {
          model.scene.rotateY(Math.PI)
          movingForward = false;
        }
      }else {
        model.scene.position.z -= 0.002
        if (model.scene.position.z <= 0) {
          model.scene.rotateY(-Math.PI)
          movingForward = true;
        }
      }
    }
  });
  camera.lookAt(0,0,0);
  loop()
  stats.update() // 更新性能监视器
  composer.render()
  renderer.render(scene,camera)
  window.requestAnimationFrame(render) // 循环渲染

}
render()

/***** gui控制面板 ****/
// 创建gui,可视化改变三维场景
const gui = new GUI()
// 默认
// 拖动条类型
gui.add(boxMesh.position, 'x', 0, 180).name('立方体X轴位置');
gui.add(boxMesh.position, 'y', 0, 180).name('立方体Y轴位置');
gui.add(boxMesh.position, 'z', 0, 180).name('立方体Z轴位置');
// 下拉类型
gui.add(obj,'scale',{
  left:-100,
  center:0,
  right:100
}).name('球的位置').onChange((val:number)=>{
  sphereMesh.position.y= val
})
// 单选框
gui.add(obj,'bool').name('是否显示立方体').onChange((val:boolean)=>{
  boxMesh.visible = val
})
const cameraPosition = {
  x:0,
  y:0,
  z:0
}
// 分组
const cameraFolder = gui.addFolder('相机')
cameraFolder.add(cameraPosition,'x',-500,500).name('相机X轴位置').onChange((val:number)=>{
  camera.position.x = val
  camera.lookAt(0,0,0)
})
cameraFolder.add(cameraPosition,'y',-500,500).name('相机Y轴位置').onChange((val:number)=>{
  camera.position.y = val
  camera.lookAt(0,0,0)
})
cameraFolder.add(cameraPosition,'z',-500,500).name('相机Z轴位置').onChange((val:number)=>{
  camera.position.z = val
  camera.lookAt(0,0,0)
})
const colorSelect = {color:0xffffff}
const ambientFolder = gui.addFolder('光源')
ambientFolder.close()
ambientFolder.addColor(colorSelect,'color').name('环境光颜色').onChange((val:string)=>{
  ambient.color.set(val)
})
ambientFolder.add(ambient,'intensity',0,2).name('环境光强度').step(0.1)
ambientFolder.addColor(colorSelect,'color').name('平行光颜色').onChange((val:string)=>{
  directionalLight.color.set(val)
})
ambientFolder.add(directionalLight, 'intensity',0,2).name('平行光强度').step(0.1);
// 子菜单
const dirFolder = ambientFolder.addFolder('平行光位置');
dirFolder.close()
dirFolder.add(directionalLight.position, 'x',-10,10);
dirFolder.add(directionalLight.position, 'y',-10,10);
dirFolder.add(directionalLight.position, 'z',-10,10);
// 设置gui位置
gui.domElement.style.right = '0px'
gui.domElement.style.width = '300px'

// 将threeJs渲染结果导出图片
function downLoad(){
  const link = document.createElement('a')
  const url = renderer.domElement.toDataURL('image/png')
  link.href= url
  link.download = 'three.png'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
window.onresize = function(){
  camera.aspect = width / height
  camera.updateProjectionMatrix()
}
</script>

<template>
	<div class="ml-2px" @click="downLoad">下载</div>
  <!-- <div id="webgl" class="mt-200px ml-100px"></div> -->
</template>

<style scoped lang="scss">
body{
  overflow: hidden;
  margin: 0px;
}
</style>
