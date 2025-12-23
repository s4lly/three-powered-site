import { useNavigate, useLocation } from 'react-router-dom'

const routeOrder = ['/', '/about', '/gallery', '/contact']

export default function PageNavigation() {
  const navigate = useNavigate()
  const location = useLocation()
  
  const currentIndex = routeOrder.indexOf(location.pathname)
  const canGoBack = currentIndex > 0
  const canGoForward = currentIndex < routeOrder.length - 1
  
  const handleBack = () => {
    if (canGoBack) {
      navigate(routeOrder[currentIndex - 1])
    }
  }
  
  const handleForward = () => {
    if (canGoForward) {
      navigate(routeOrder[currentIndex + 1])
    }
  }
  
  return (
    <div className="page-navigation">
      <button 
        onClick={handleBack} 
        disabled={!canGoBack}
        className="nav-button nav-button-back"
      >
        ← Back
      </button>
      <button 
        onClick={handleForward} 
        disabled={!canGoForward}
        className="nav-button nav-button-forward"
      >
        Forward →
      </button>
    </div>
  )
}

