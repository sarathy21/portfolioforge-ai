import type { Portfolio } from '@/types/portfolio'
import RequestTemplate from './RequestTemplate'

// Journey 3D: the current sarathy.me, which is the Request design with a scroll-driven 3D layer.
export default function Journey3DTemplate(props: { portfolio: Portfolio; preview?: boolean; live3d?: boolean }) {
  return <RequestTemplate {...props} journey3d />
}
