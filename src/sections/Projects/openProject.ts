import { sceneStore } from '../../scenes/shared/store'

export const openProject = (id: string) => sceneStore.set({ activeProject: id })
