import { MotionConfig } from 'framer-motion'
import { SmoothScroll } from './components/layout/SmoothScroll'
import { ScrollProgress } from './components/layout/ScrollProgress'
import { Footer } from './components/layout/Footer'
import { Navbar } from './components/navigation/Navbar'
import { IntroSequence } from './sections/Hero/IntroSequence'
import { Hero } from './sections/Hero/Hero'
import { About } from './sections/About/About'
import { Experience } from './sections/Experience/Experience'
import { Skills } from './sections/Skills/Skills'
import { Projects } from './sections/Projects/Projects'
import { ProjectModal } from './sections/Projects/ProjectModal'
import { Achievements } from './sections/Achievements/Achievements'
import { BitFlare } from './sections/BitFlare/BitFlare'
import { Contact } from './sections/Contact/Contact'
import { Bands } from './sections/Bands/Bands'
import { Cursor } from './components/fx/Cursor'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <IntroSequence />
        <ScrollProgress />
        <Navbar />
        <main id="main" className="overflow-x-clip">
          <Hero />
          <Bands />
          <About />
          <Experience />
          <Skills />
          <Projects />
          <Achievements />
          <BitFlare />
          <Contact />
        </main>
        <Footer />
        <ProjectModal />
        <Cursor />
        <div aria-hidden className="grain" />
      </SmoothScroll>
    </MotionConfig>
  )
}
