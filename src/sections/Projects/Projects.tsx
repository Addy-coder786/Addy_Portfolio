import { flagshipProjects, labProjects, projectById, projects } from '../../data/projects'
import { SectionLabel } from '../../components/ui/SectionLabel'
import { RevealHeading } from '../../components/animations/RevealHeading'
import { Reveal } from '../../components/animations/Reveal'
import { FlagshipStack } from './Flagships'
import { LabBench } from './LabBench'
import { TONE } from '../../utils/tone'

export function Projects() {
  return (
    <section
      id="projects"
      data-theme="dark"
      data-nav="projects"
      aria-labelledby="projects-title"
      className="relative bg-void py-28 text-bone sm:py-36"
    >
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionLabel index="04" title="Projects" chapter="Selected work" accent={TONE.steel} />
            <RevealHeading
              id="projects-title"
              className="display-xl mt-8"
              highlight={{ line: 0, className: 'paper', tilt: -2 }}
              lines={[
                'SELECTED',
                <span>
                  WORK<span className="text-steel">.</span>{' '}
                  <span className="align-top font-mono text-[max(0.18em,0.75rem)] font-medium tracking-normal text-steel">({projects.length})</span>
                </span>,
              ]}
            />
          </div>
          <Reveal className="lg:col-span-4">
            <p className="lede text-bone/85">
              {flagshipProjects.length} flagship systems I’d defend line by line, then {labProjects.length} more builds across web,
              hardware and software, with live demos and source code where they exist.
            </p>
          </Reveal>
        </div>

        <div className="mt-20 sm:mt-24">
          <FlagshipStack floodnet={projectById('floodnet')} mudra={projectById('mudra')} queueless={projectById('queueless')} />
        </div>

        <div className="mt-32 border-t border-white/10 pt-24 sm:mt-40">
          <LabBench />
        </div>
      </div>
    </section>
  )
}
