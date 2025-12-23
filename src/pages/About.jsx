import './About.css'
import AnimatedPage from '../components/AnimatedPage'
import PageNavigation from '../components/PageNavigation'

function About() {
  return (
    <AnimatedPage className="about-container" origin="topRight">
      <h1>About</h1>
      <p>This is the about page.</p>
      <PageNavigation />
    </AnimatedPage>
  )
}

export default About

