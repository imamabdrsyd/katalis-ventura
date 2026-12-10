import { createOmniChannelImageHandlers } from '@/lib/api/server/omniChannelImages';

/** POST · DELETE · PATCH /api/omni-channel/[businessId]/gallery (lihat createOmniChannelImageHandlers). */
export const { POST, DELETE, PATCH } = createOmniChannelImageHandlers('gallery');
