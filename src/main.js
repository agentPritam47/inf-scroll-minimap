import Lenis from 'lenis'

const lenis = new Lenis({
  infinite: true,
})

const images = document.querySelectorAll('.page img')
const mapContents = document.querySelectorAll('.map .content')
const sections = document.querySelectorAll('.page')
const assets = document.querySelectorAll('.map .asset .img')



function updateParallax(){
  images.forEach(img=>{
    const page = img.closest('.page')
    const rect = page.getBoundingClientRect()
    const scrollProgress = (rect.top / window.innerHeight)
    const translateY = -scrollProgress * 150
    img.style.transform = `translateY(${translateY}px)`
  })
}

function updateMap(){
  const scrollY = lenis.scroll
  const totalHeight = document.body.scrollHeight - window.innerHeight
  const scrollProgress = scrollY / totalHeight

  mapContents.forEach(content=>{
    const translateY = -scrollProgress * (mapContents.length -1) * 100
    content.style.transform = `translateY(${translateY}%)`
  })

  assets.forEach((asset, index) => {
    const translateY = -scrollProgress * (assets.length - 1) * 100
    asset.style.transform = `translateY(${translateY}%)`
  })
}

function titleFadeObserver(){
  const map = document.querySelector('.map')

  const observer = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      const opacity = entry.intersectionRatio
      const blur = (1 - opacity) * 10

      entry.target.style.opacity = opacity
      entry.target.style.filter = `blur(${blur}px)`
    })
  }, {
    root: map,
    rootMargin: "-30px",
    threshold: [0, 0.25, 0.5, 0.75, 1]
  })

  mapContents.forEach(content=>{
    content.querySelectorAll('.title1, .title2').forEach(title=>{
      observer.observe(title)
    })
  })
}

function initSnapScroll() {
  let isSnapping = false
  let scrollTimeout = null

  function snapToSection(section) {
    if (!section || isSnapping) return
    
    isSnapping = true

    const safetyTimeout = setTimeout(() => {
      if (isSnapping) {
        isSnapping = false
      }
    }, 1000)
    
    const viewportHeight = window.innerHeight
    const sectionHeight = section.offsetHeight
    const centerPosition = section.offsetTop - (viewportHeight - sectionHeight) / 2
    
    lenis.scrollTo(centerPosition, {
      duration: 0.5,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      onComplete: () => {
        isSnapping = false
        clearTimeout(safetyTimeout)
      }
    })
  }

  function checkAndSnap() {
    let mostVisibleSection = null
    let maxVisibleArea = 0
    
    sections.forEach(section => {
      const rect = section.getBoundingClientRect()
      const viewportHeight = window.innerHeight
      
      const visibleArea = rect.height - Math.max(0, -rect.top) - Math.max(0, rect.bottom - viewportHeight)
      
      if (visibleArea > maxVisibleArea) {
        maxVisibleArea = visibleArea
        mostVisibleSection = section
      }
    })
    
    if (mostVisibleSection) {
      const viewportHeight = window.innerHeight
      const targetPos = mostVisibleSection.offsetTop - (viewportHeight - mostVisibleSection.offsetHeight) / 2
      const difference = Math.abs(window.scrollY - targetPos)
      
      if (difference > 1) {
        snapToSection(mostVisibleSection)
      }
    }
  }

  lenis.on('scroll', () => {
    if (isSnapping) return
    
    clearTimeout(scrollTimeout)
    scrollTimeout = setTimeout(checkAndSnap, 50)
  })
}




function raf(time) {
  lenis.raf(time)
  updateParallax()
  updateMap()
  requestAnimationFrame(raf)
}

initSnapScroll()
titleFadeObserver()
raf()