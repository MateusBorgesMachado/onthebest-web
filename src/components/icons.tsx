import type { SVGProps } from 'react'

function Icon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {props.children}
    </svg>
  )
}

export function IconInventory() {
  return (
    <Icon>
      <path d="M3.5 7.5 12 3.5l8.5 4L12 11.5 3.5 7.5Z" />
      <path d="M3.5 7.5V16.5L12 20.5l8.5-4V7.5" />
      <path d="M12 11.5V20.5" />
    </Icon>
  )
}

export function IconSales() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="8.25" />
      <path d="M12 7.5v9M9.5 9.2c.6-.8 1.4-1.2 2.5-1.2 1.6 0 2.6.8 2.6 2s-1 1.8-2.6 2.1c-1.6.3-2.6.9-2.6 2.1 0 1.2 1 2 2.6 2 1.1 0 2-.4 2.6-1.2" />
    </Icon>
  )
}

export function IconBadge() {
  return (
    <Icon>
      <circle cx="12" cy="9" r="3" />
      <path d="M6.5 19.5v-1.2A3.8 3.8 0 0 1 10.3 14.5h3.4a3.8 3.8 0 0 1 3.8 3.8v1.2" />
      <path d="M8 5.5h8" />
    </Icon>
  )
}

export function IconPeople() {
  return (
    <Icon>
      <circle cx="9" cy="9" r="2.6" />
      <circle cx="16" cy="10" r="2.1" />
      <path d="M4.5 18.5v-.8A3.2 3.2 0 0 1 7.7 14.5h2.6a3.2 3.2 0 0 1 3.2 3.2v.8" />
      <path d="M13.2 14.8h1.6a3 3 0 0 1 3 3v.7" />
    </Icon>
  )
}

export function IconSettings() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18" />
    </Icon>
  )
}
