import './Contact.css'
import AnimatedPage from '../components/AnimatedPage'
import PageNavigation from '../components/PageNavigation'

function Contact() {
  return (
    <AnimatedPage className="contact-container" origin="bottomRight">
      <h1>Contact</h1>
      <p>Get in touch with us.</p>
      <PageNavigation />
    </AnimatedPage>
  )
}

export default Contact

