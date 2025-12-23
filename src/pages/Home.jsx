import './Home.css'
import AnimatedPage from '../components/AnimatedPage'
import PageNavigation from '../components/PageNavigation'

function Home() {
  return (
    <AnimatedPage className="home-container" origin="bottom">
      <h1>Home</h1>
      <p>Welcome to the home page!</p>
      <PageNavigation />
    </AnimatedPage>
  )
}

export default Home

