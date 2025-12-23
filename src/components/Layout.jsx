import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// Module-level variables to persist Three.js objects across component remounts
let sceneInstance = null
let cameraInstance = null
let rendererInstance = null
let controlsInstance = null
let animationIdInstance = null
let _modelInstance = null
let _handleResizeInstance = null
let isInitialized = false

// Camera rig references
let cameraRig = null
let introPosition = null
let introTarget = null
let alienPosition = null
let alienTarget = null
let currentCameraRig = 'intro' // 'intro' or 'alien'

// Globe reference
let earthGlobeInstance = null

// Animation loop function at module level to ensure it persists
function animateLoop() {
  if (!isInitialized || !rendererInstance || !sceneInstance || !cameraInstance) {
    return
  }

  animationIdInstance = requestAnimationFrame(animateLoop)

  // Smooth camera transitions using lerp
  if (cameraRig) {
    let camPos = null
    let camTarget = null

    if (currentCameraRig === 'intro' && introPosition && introTarget) {
      camPos = introPosition
      camTarget = introTarget
    } else if (currentCameraRig === 'alien' && alienPosition && alienTarget) {
      camPos = alienPosition
      camTarget = alienTarget
    }

    if (camPos && camTarget) {
      const targetPos = camPos.getWorldPosition(new THREE.Vector3())
      const lookAtPos = camTarget.getWorldPosition(new THREE.Vector3())

      // Temporarily disable OrbitControls during camera rig transitions to prevent interference
      if (controlsInstance) {
        controlsInstance.enabled = false
      }

      cameraInstance.position.lerp(targetPos, 0.05)
      cameraInstance.lookAt(lookAtPos)
    } else if (controlsInstance) {
      // Re-enable OrbitControls when not using camera rigs
      controlsInstance.enabled = true
    }
  }

  // Animate globe rotation
  if (earthGlobeInstance) {
    earthGlobeInstance.rotation.y += 0.005 // Rotate around Y-axis
  }

  // Only update OrbitControls if it's enabled (disabled during camera rig transitions)
  if (controlsInstance && controlsInstance.enabled) {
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
 
    // Load GLB model
    const loader = new GLTFLoader()
    loader.load(
      '/demo.glb',
      (gltf) => {
        const model = gltf.scene
        _modelInstance = model
        scene.add(model)

        // Find camera rig groups and globe
        model.traverse((child) => {
          // Find the earth globe
          if (child.name === 'earth_globe' || child.name === 'earth_globe.glb' || child.name.toLowerCase().includes('earth_globe')) {
            earthGlobeInstance = child
            console.log('Found earth globe:', child.name)
          }

          if (child.name === 'CameraRig') {
            cameraRig = child
            
            // Traverse CameraRig's children to find Intro and Alien
            child.children.forEach((rigChild) => {
              if (rigChild.name === 'Intro') {
                rigChild.children.forEach((introChild) => {
                  if (introChild.name === 'Position') {
                    introPosition = introChild
                  } else if (introChild.name === 'Target') {
                    introTarget = introChild
                  }
                })
              } else if (rigChild.name === 'Alien') {
                rigChild.children.forEach((alienChild) => {
                  // Handle both "Position" and "Position_1" naming patterns
                  if (alienChild.name === 'Position' || alienChild.name === 'Position_1' || alienChild.name.startsWith('Position')) {
                    alienPosition = alienChild
                  } else if (alienChild.name === 'Target' || alienChild.name === 'Target_1' || alienChild.name.startsWith('Target')) {
                    alienTarget = alienChild
                  }
                })
              }
            })
          }
        })
        
        // Also try direct traverse as fallback
        if (!introPosition || !introTarget || !alienPosition || !alienTarget || !earthGlobeInstance) {
          model.traverse((child) => {
            // Try to find globe if not already found
            if (!earthGlobeInstance && (child.name === 'earth_globe' || child.name === 'earth_globe.glb' || child.name.toLowerCase().includes('earth_globe'))) {
              earthGlobeInstance = child
              console.log('Found earth globe (fallback):', child.name)
            }

            if (child.name === 'Intro' && (!introPosition || !introTarget)) {
              child.children.forEach((introChild) => {
                if (introChild.name === 'Position' && !introPosition) {
                  introPosition = introChild
                } else if (introChild.name === 'Target' && !introTarget) {
                  introTarget = introChild
                }
              })
            } else if (child.name === 'Alien' && (!alienPosition || !alienTarget)) {
              child.children.forEach((alienChild) => {
                // Handle both "Position" and "Position_1" naming patterns
                if ((alienChild.name === 'Position' || alienChild.name === 'Position_1' || alienChild.name.startsWith('Position')) && !alienPosition) {
                  alienPosition = alienChild
                } else if ((alienChild.name === 'Target' || alienChild.name === 'Target_1' || alienChild.name.startsWith('Target')) && !alienTarget) {
                  alienTarget = alienChild
                }
              })
            }
          })
        }

        // Set initial camera position to Intro
        if (introPosition && introTarget) {
          const introPos = introPosition.getWorldPosition(new THREE.Vector3())
          const introLookAt = introTarget.getWorldPosition(new THREE.Vector3())
          camera.position.copy(introPos)
          camera.lookAt(introLookAt)
          currentCameraRig = 'intro'
        }
      },
      (progress) => {
        // Progress callback (optional)
        console.log('Loading progress:', (progress.loaded / progress.total * 100) + '%')
      },
      (error) => {
        console.error('Error loading GLB model:', error)
      }
    )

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
    _handleResizeInstance = handleResize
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

  // Handle camera transitions based on route
  useEffect(() => {
    if (!isInitialized) return

    // Determine which camera rig to use based on route
    const path = location.pathname
    
    if (path === '/' || path === '' || path === '/#/') {
      // Home page - use Intro camera
      if (cameraRig && introPosition && introTarget) {
        currentCameraRig = 'intro'
      }
    } else if (path === '/about' || path === 'about' || path === '/#/about') {
      // About page - use Alien camera
      if (cameraRig && alienPosition && alienTarget) {
        currentCameraRig = 'alien'
      }
    }
    // Add more routes as needed
  }, [location.pathname])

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

