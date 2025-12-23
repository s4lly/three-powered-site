import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import gsap from 'gsap'


function App() {
  console.log('='.repeat(50), 'App', '='.repeat(50))
  const canvasRef = useRef(null)
  // Store Three.js objects in refs so they're accessible outside useEffect
  const sceneRef = useRef(null)
  const cameraRef = useRef(null)
  const rendererRef = useRef(null)
  const controlsRef = useRef(null)
  const animationIdRef = useRef(null)

  useEffect(() => {
    if (!canvasRef.current) return

    const scene = new THREE.Scene()
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true, // Better quality rendering
    })
    rendererRef.current = renderer

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)) // Cap pixel ratio for performance
    renderer.setSize(window.innerWidth, window.innerHeight)
 
    camera.position.setZ(30)

    const geometry = new THREE.TorusGeometry(10, 3, 16, 100)
    const material = new THREE.MeshStandardMaterial({ color: 0xff6347 })
    const torus = new THREE.Mesh(geometry, material)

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
      if (!camera || !renderer) return
      
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', handleResize)

    function animate() {
      animationIdRef.current = requestAnimationFrame(animate)

      torus.rotation.x += 0.01
      torus.rotation.y += 0.005
      torus.rotation.z += 0.01

      controls.update()

      renderer.render(scene, camera)
    }

    animate()

    // Cleanup function
    return () => {
      window.removeEventListener('resize', handleResize)
      
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current)
      }
      
      if (controlsRef.current) {
        controlsRef.current.dispose()
      }
      
      if (rendererRef.current) {
        rendererRef.current.dispose()
      }
      
      // Dispose of geometries and materials
      geometry.dispose()
      material.dispose()
      
      // Dispose of star geometries and materials
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry?.dispose()
          object.material?.dispose()
        }
      })

      // Clear refs
      sceneRef.current = null
      cameraRef.current = null
      rendererRef.current = null
      controlsRef.current = null
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef}></canvas>
      <div
        // style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', fontSize: '100px'}}
        className="container"
      >
        <p>hello world</p>
        <button onClick={() => {
          if (!cameraRef.current) return
          
          gsap.to(cameraRef.current.position, {
            x: 10,
            y: 5,
            z: 10,
            duration: 1.5,
            ease: "power2.inOut",
            onUpdate: () => {
              cameraRef.current.lookAt(0, 0, 0)
            }
          })
        }}>
          Reload
        </button>
      </div>
    </>
  )
}

export default App
