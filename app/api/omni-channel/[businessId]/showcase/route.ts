import { createOmniChannelImageHandlers } from '@/lib/api/server/omniChannelImages';

/** POST · DELETE · PATCH /api/omni-channel/[businessId]/showcase (lihat createOmniChannelImageHandlers). */
export const { POST, DELETE, PATCH } = createOmniChannelImageHandlers('showcase');
