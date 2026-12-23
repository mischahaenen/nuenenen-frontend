import type { Image } from './image'

export type Footer = {
  id: number
  Title: string
  Links: Link[]
  Images: Image[]
}

export type FooterResonse = {
  data: Footer
}

export type Link = {
  Name: string
  Link: string
}
