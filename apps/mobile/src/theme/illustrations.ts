// Julio's Stitch drawings, shared by the web screens, the landing page and this app
// (packages/ui/art). Show them with <Art />, never with a plain Image.
export const illustrations = {
  guideWaving: require("../../../../packages/ui/art/guide-waving.webp"),
  guidePackage: require("../../../../packages/ui/art/guide-package.webp"),
  guideBell: require("../../../../packages/ui/art/guide-bell.webp"),
  guideCelebrating: require("../../../../packages/ui/art/guide-celebrating.webp"),
  llamaCamera: require("../../../../packages/ui/art/llama-camera.webp"),
  armadilloStore: require("../../../../packages/ui/art/armadillo-store.webp"),
  condorClaim: require("../../../../packages/ui/art/condor-claim.webp"),
} as const;

export type IllustrationName = keyof typeof illustrations;
