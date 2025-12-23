import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import gsap from 'gsap'

// Module-level variables to persist Three.js objects across component remounts
let sceneInstance = null
let cameraInstance = null
let rendererInstance = null
let controlsInstance = null
let animationIdInstance = null
let torusInstance = null
let handleResizeInstance = null
let isInitialized = false

// Animation loop function at module level to ensure it persists
function animateLoop() {
  if (!isInitialized || !rendererInstance || !sceneInstance || !cameraInstance) {
    return
  }

  animationIdInstance = requestAnimationFrame(animateLoop)

  if (torusInstance) {
    torusInstance.rotation.x += 0.01
    torusInstance.rotation.y += 0.005
    torusInstance.rotation.z += 0.01
  }

  if (controlsInstance) {
    controlsInstance.update()
  }

  rendererInstance.render(sceneInstance, cameraInstance)
}

function Layout() {
  console.log('='.repeat(50), 'Layout', '='.repeat(50))
  const location = useLocation()
  const canvasRef = useRef(null)
  // Store Three.js objects in refs so they're accessible outside useEffect
  const sceneRef = useRef(null)
  const cameraRef = useRef(null)
  const rendererRef = useRef(null)
  const controlsRef = useRef(null)
  const animationIdRef = useRef(null)

  useEffect(() => {
    // If already initialized, replace the new canvas with the existing renderer canvas
    if (isInitialized && rendererInstance && canvasRef.current) {
      const existingCanvas = rendererInstance.domElement
      
      // If we have a different canvas element, replace it with the renderer's canvas
      if (canvasRef.current !== existingCanvas && canvasRef.current.parentNode) {
        canvasRef.current.parentNode.replaceChild(existingCanvas, canvasRef.current)
      }
      
      // Update refs to point to existing instances
      sceneRef.current = sceneInstance
      cameraRef.current = cameraInstance
      rendererRef.current = rendererInstance
      controlsRef.current = controlsInstance
      animationIdRef.current = animationIdInstance
      canvasRef.current = existingCanvas
      
      // Ensure animation loop is still running (restart if it was stopped)
      if (!animationIdInstance) {
        animateLoop()
      }
      
      return
    }
    
    if (!canvasRef.current) return

    // Initialize Three.js scene (only once)
    const scene = new THREE.Scene()
    sceneInstance = scene
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
    cameraInstance = camera
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true, // Better quality rendering
    })
    rendererInstance = renderer
    rendererRef.current = renderer

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)) // Cap pixel ratio for performance
    renderer.setSize(window.innerWidth, window.innerHeight)
 
    camera.position.setZ(30)

    const geometry = new THREE.TorusGeometry(10, 3, 16, 100)
    const material = new THREE.MeshStandardMaterial({ color: 0xff6347 })
    const torus = new THREE.Mesh(geometry, material)
    torusInstance = torus

    scene.add(torus)

    const pointLight = new THREE.PointLight(0xffffff, 1000, 100)
    pointLight.position.set(5, 5, 5)

    const ambientLight = new THREE.AmbientLight(0xffffff)
    scene.add(pointLight, ambientLight)

    const lightHelper = new THREE.PointLightHelper(pointLight)
    const gridHelper = new THREE.GridHelper(200, 50)
    scene.add(lightHelper, gridHelper)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.enableZoom = true
    controlsInstance = controls
    controlsRef.current = controls

    function addStar() {
      const geometry = new THREE.SphereGeometry(0.25)
      const material = new THREE.MeshStandardMaterial({ color: 0xffffff })
      const star = new THREE.Mesh(geometry, material)

      const [x, y, z] = Array(3).fill().map(() => THREE.MathUtils.randFloatSpread(100))
      star.position.set(x, y, z)
      scene.add(star)
    }

    Array(200).fill().forEach(addStar)

    // Handle window resize
    const handleResize = () => {
      if (!cameraInstance || !rendererInstance) return
      
      cameraInstance.aspect = window.innerWidth / window.innerHeight
      cameraInstance.updateProjectionMatrix()
      rendererInstance.setSize(window.innerWidth, window.innerHeight)
    }
    handleResizeInstance = handleResize
    window.addEventListener('resize', handleResize)

    // Start the animation loop (only runs once due to isInitialized flag)
    isInitialized = true
    animateLoop()

    // Cleanup function - don't clean up to persist the scene across route changes
    return () => {
      // Just clear local refs, don't dispose
      sceneRef.current = null
      cameraRef.current = null
      rendererRef.current = null
      controlsRef.current = null
      animationIdRef.current = null
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef}></canvas>
      <AnimatePresence mode="wait" initial={false}>
        <Outlet key={location.pathname} />
      </AnimatePresence>
    </>
  )
}

export default Layout

