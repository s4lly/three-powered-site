import './Gallery.css'
import AnimatedPage from '../components/AnimatedPage'
import PageNavigation from '../components/PageNavigation'

function Gallery() {
  return (
    <AnimatedPage className="gallery-container" origin="topLeft">
      <h1>Gallery</h1>
      <p>Explore our collection of visual works.</p>
      <PageNavigation />
    </AnimatedPage>
  )
}

export default Gallery

