/**
 * Handler DM masuk Instagram — dipanggil dari webhook route.
 *
 * Alur per pesan (mirror WhatsApp handler, reuse helper leads):
 * 1. Skip echo (pesan yang dikirim akun bisnis sendiri) → hindari loop
 * 2. Lookup bisnis dari recipient.id (IGSID akun bisnis) di channel_integrations
 * 3. Upsert lead by (business_id, 'instagram', sender.id)
 * 4. Simpan inbound ke lead_messages (dedup by mid)
 * 5. Kalau ai_enabled: generate balasan
 *    - ai_mode='auto'  → decrypt token bisnis → kirim DM → simpan outbound (sender='ai')
 *    - ai_mode='draft' → simpan outbound (sender='ai', meta.is_draft=true), JANGAN kirim
 *
 * Error di-log saja, tidak throw — webhook harus selalu balas 200.
 */

import { createAdminClient } from '@/lib/supabase-server';
import {
  fetchLeadHistoryForAI,
  findActiveIntegration,
  insertLeadMessage,
  upsertLead,
} from '@/lib/leads';
import { hitRateLimit } from '@/lib/api/server/rateLimit';
import { generateLeadReply } from '@/lib/ai/leadAssistant';
import { generateConciergeReply } from '@/lib/ai/concierge';
import { getAiTier } from '@/lib/ai/concierge/tier';
import { getFreshToken } from './token';
import { sendInstagramMessage, sendInstagramImage, getInstagramSenderName } from './api';
import type { InstagramWebhookEntry, InstagramMessaging } from './types';
import type { ChannelIntegration } from '@/types';
import type { SupabaseClient } from '@supabase/supabase-js';

export async function handleInstagramEntry(entry: InstagramWebhookEntry): Promise<void> {
  const events = entry.messaging ?? [];
  if (events.length === 0) return; // bukan event pesan — abaikan

  const supabase = createAdminClient();

  // Lookup bisnis dari ID akun Instagram (entry.id = recipient.id akun bisnis)
  const integration = await findActiveIntegration(supabase, {
    channel: 'instagram',
    externalAccountId: entry.id,
  });
  if (!integration) {
    console.warn('[instagram/handler] tidak ada integrasi aktif untuk ig account:', entry.id);
    return;
  }

  for (const event of events) {
    try {
      await processEvent(supabase, integration.business_id, integration, event);
    } catch (err) {
      console.error('[instagram/handler] error memproses event:', event.message?.mid, err);
    }
  }
}

async function processEvent(
  supabase: SupabaseClient,
  businessId: string,
  integration: ChannelIntegration,
  event: InstagramMessaging
): Promise<void> {
  const message = event.message;
  if (!message) return; // bukan event pesan (read/reaction/dll)

  const isEcho = message.is_echo === true;
  // Jika echo (pesan admin), customer ada di recipient. Jika biasa (inbound), customer ada di sender.
  const customerId = isEcho ? event.recipient?.id : event.sender?.id;
  if (!customerId) return;

  // Token diperpanjang di sini kalau umurnya menipis — webhook adalah satu-
  // satunya jalur yang rutin jalan, jadi ini titik refresh paling andal.
  const businessToken = await getFreshToken(supabase, integration);

  // Coba lookup nama/username via Graph API — gagal → fallback @customerId.
  const senderName =
    (businessToken ? await getInstagramSenderName(businessToken, customerId) : null) ??
    `@${customerId}`;

  // 1. Upsert lead
  const lead = await upsertLead(supabase, {
    businessId,
    channel: 'instagram',
    externalId: customerId,
    name: senderName, // selalu simpan nama customer
    lastMessageAt: new Date(event.timestamp || Date.now()).toISOString(),
  });
  if (!lead) return;

  // 2. Simpan pesan (dedup by mid). Pesan non-teks → placeholder.
  const content = message.text ?? '[pesan instagram]';
  const saved = await insertLeadMessage(supabase, {
    leadId: lead.id,
    businessId,
    direction: isEcho ? 'outbound' : 'inbound',
    sender: isEcho ? 'human' : 'customer', // Asumsikan echo adalah pesan manual admin (echo balasan AI akan di-dedup)
    content,
    externalMessageId: message.mid,
  });
  if (!saved) return;

  // JIKA ECHO, BERHENTI DI SINI. Jangan biarkan AI merespons pesannya sendiri/pesan admin.
  if (isEcho) return;

  // 3. AI — hanya untuk pesan teks INBOUND
  if (!integration.ai_enabled || !message.text) return;
  // Lead yang membanjiri pesan tetap tersimpan di inbox, cuma tidak dibalas AI
  // sampai jendelanya lewat.
  if ((await hitRateLimit('lead-reply', lead.id)) !== null) return;

  const history = await fetchLeadHistoryForAI(supabase, lead.id);
  const result = getAiTier(integration) === 'pro'
    ? await generateConciergeReply(supabase, integration, lead, history)
    : await generateLeadReply(supabase, integration, lead, history);
  if (!result) return;

  if (integration.ai_mode === 'auto') {
    const token = businessToken;
    if (!token) {
      console.warn('[instagram/handler] token bisnis tidak tersedia — simpan draft');
    } else {
      let finalReply = result.reply;
      const inlineUrls = finalReply.match(/https:\/\/res\.cloudinary\.com\/[^\s)\]"']+/g) || [];

      // Bersihkan URL inline dari teks
      for (const rawUrl of inlineUrls) {
        finalReply = finalReply.replace(rawUrl, '').trim();
      }

      const rawImageUrls = [...(result.images || []), ...inlineUrls];
      // Hapus duplikat dan bersihkan tanda baca di akhir
      const uniqueImageUrls = [...new Set(rawImageUrls)];
      const cleanUrls = uniqueImageUrls.map(url => url.replace(/[.,!?]+$/, ''));

      // Kirim attachment gambar satu per satu (kalau ada)
      for (const url of cleanUrls) {
        await sendInstagramImage(token, customerId, url);
      }

      if (finalReply) {
        const sent = await sendInstagramMessage(token, customerId, finalReply);
        if (sent.ok) {
          await insertLeadMessage(supabase, {
            leadId: lead.id,
            businessId,
            direction: 'outbound',
            sender: 'ai',
            content: result.reply, // Tetap simpan konten asli di history
            externalMessageId: sent.messageId ?? null,
            meta: { provider: result.provider, model: result.model },
          });
          return;
        }
        console.warn('[instagram/handler] kirim balasan gagal:', sent.error);
      } else {
        // Kalau reply hanya berisi gambar, tetap simpan history
        await insertLeadMessage(supabase, {
          leadId: lead.id,
          businessId,
          direction: 'outbound',
          sender: 'ai',
          content: result.reply,
          meta: { provider: result.provider, model: result.model },
        });
        return;
      }
    }
  }

  // ai_mode='draft' ATAU auto yang gagal kirim → simpan sebagai draft
  await insertLeadMessage(supabase, {
    leadId: lead.id,
    businessId,
    direction: 'outbound',
    sender: 'ai',
    content: result.reply,
    meta: { provider: result.provider, model: result.model, is_draft: true },
  });
}
