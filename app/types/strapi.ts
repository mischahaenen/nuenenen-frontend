import type { BlocksContent } from 'vue-strapi-blocks-renderer'

interface PageZoneComponent<Type extends string> {
  id: number
  __component: Type
  Title: string | null
}

export interface SectionZone extends PageZoneComponent<'pages.section'> {
  Description: BlocksContent | null
  Image: Image | null
}

export interface DocumentZone extends PageZoneComponent<'pages.document'> {
  files: CmsFile[] | null
}

export interface QPZone extends PageZoneComponent<'pages.quartalsprogramm'> {
  Document: CmsFile | null
  Image: Image | null
}

export interface GroupZone extends PageZoneComponent<'pages.group'> {
  leaders: Leader[]
}

export interface ImageZone extends PageZoneComponent<'pages.image'> {
  images: Image[]
}

export interface IFrameZone extends PageZoneComponent<'pages.pfadiheim'> {
  Description: BlocksContent | null
  iFrame: string
  images: Image[] | null
}

export interface ContactZone extends PageZoneComponent<'pages.contact'> {
  Description: BlocksContent | null
}

export interface StepZone extends PageZoneComponent<'pages.steps'> {
  Description: BlocksContent | null
  steps: (Step & { logo: Image })[]
}

export interface BlogZone extends PageZoneComponent<'pages.blog'> {
  Description: BlocksContent | null
}

export interface KastenzettelZone extends PageZoneComponent<'pages.kastenzeddel'> {
  Description: BlocksContent | null
  StartDate: string
  EndDate: string
  Location: string
  StartTime: string
  EndTime: string
}

export type PageZoneItem =
  | SectionZone
  | DocumentZone
  | GroupZone
  | ImageZone
  | IFrameZone
  | ContactZone
  | StepZone
  | BlogZone
  | KastenzettelZone
  | QPZone

export type PageZone = PageZoneItem[]

export type Page = {
  id: number
  title: string
  description: string
  slug: string
  url: string
  ActionButtonName: string | null
  ActionButtonLink: string | null
  ShowSectionsInMenu?: boolean | null
  pageZone: PageZone
  createdAt: string
  updatedAt: string
  publishedAt: string
}

export type Post = {
  id: number
  title: string
  description: BlocksContent | null
  step: Step | null
  createdAt: string
  slug: string | null
  images: Image[] | null
}

export type Step = {
  id: number
  Name: string
  Slug: string
  Description: string
}

export type Leader = {
  id: number
  Name: string
  Position: string
  Email: string
  Image: Image | null
}

export type ImageFormat = {
  url: string
  width: number
  height: number
}

export type Image = {
  id: number
  name: string
  alternativeText: string | null
  width: number
  height: number
  hash: string
  ext: string
  url: string
  formats?: Partial<
    Record<'large' | 'medium' | 'small' | 'thumbnail', ImageFormat>
  > | null
}

export type CmsFile = {
  id: number
  name: string
  url: string
}

export type Footer = {
  id: number
  Title: string
  Links: Link[]
  Images: Image[]
}

export type Link = {
  Name: string
  Link: string
}

export type ContactSender = {
  id: number
  documentId: string
  Name: string
}
