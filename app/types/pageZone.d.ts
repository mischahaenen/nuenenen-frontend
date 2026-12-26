import type { BlocksContent } from 'vue-strapi-blocks-renderer'
import type { IFile } from './file'
import type { Image } from './image'
import type { Leader } from './leader'
import type { Step } from './step'

interface PageZoneComponent {
  id: number
  __component: string
  Title: string | null
}

interface Section extends PageZoneComponent {
  Description: BlocksContent | null
  Image: Image | null
}

interface DocumentZone extends PageZoneComponent {
  files: IFile[] | null
}

interface QPZone extends PageZoneComponent {
  Document: IFile | null
  Image: Image | null
}

interface Group extends PageZoneComponent {
  leaders: Leader[]
}

interface ImageZone extends PageZoneComponent {
  images: Image[]
}

interface IFrame extends PageZoneComponent {
  Description: BlocksContent | null
  iFrame: string
  images: Image[] | null
}

interface ContactZone extends PageZoneComponent {
  Description: BlocksContent | null
}

interface StepZone extends PageZoneComponent {
  Description: BlocksContent | null
  steps: Step[]
}

interface BlogZone extends PageZoneComponent {
  Description: BlocksContent | null
}

interface KastenzettelZone extends PageZoneComponent {
  Description: BlocksContent | null
  StartDate: string
  EndDate: string
  Location: string
  StartTime: string
  EndTime: string
}

type PageZoneItem =
  | Section
  | DocumentZone
  | Group
  | ImageZone
  | IFrame
  | ContactZone
  | StepZone
  | BlogZone
  | KastenzettelZone
  | QPZone

type PageZone = PageZoneItem[]
