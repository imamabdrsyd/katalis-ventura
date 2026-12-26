// Telegram Bot API types (subset yang dipakai)

export interface TelegramUser {
  id: number;
  is_bot: boolean;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

export interface TelegramChat {
  id: number;
  type: 'private' | 'group' | 'supergroup' | 'channel';
  first_name?: string;
  last_name?: string;
  username?: string;
}

export interface TelegramPhotoSize {
  file_id: string;
  file_unique_id: string;
  width: number;
  height: number;
  file_size?: number;
}

export interface TelegramMessage {
  message_id: number;
  from?: TelegramUser;
  chat: TelegramChat;
  date: number;
  text?: string;
  caption?: string;
  photo?: TelegramPhotoSize[];
}

export interface TelegramCallbackQuery {
  id: string;
  from: TelegramUser;
  message?: TelegramMessage;
  chat_instance: string;
  data?: string;
}

export interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
  edited_message?: TelegramMessage;
  callback_query?: TelegramCallbackQuery;
}

export interface InlineKeyboardButton {
  text: string;
  callback_data?: string;
  url?: string;
}

export type InlineKeyboardMarkup = {
  inline_keyboard: InlineKeyboardButton[][];
};

// Internal types

export type TransactionCategory = 'EARN' | 'OPEX' | 'VAR' | 'CAPEX' | 'TAX' | 'FIN';

export type ParsedTransaction = {
  name: string;
  amount: number;
  category: TransactionCategory;
  confidence: 'high' | 'medium' | 'low';
  raw: string;
};

/** Transaksi yang menunggu konfirmasi di `telegram_connections.pending_transaction`. */
export type PendingTransaction = ParsedTransaction & {
  /** Id yang akan dipakai saat disimpan, lihat `transactionIdFor()`. */
  transaction_id: string;
};

export interface TelegramConnection {
  id: string;
  user_id: string;
  telegram_chat_id: number;
  telegram_username: string | null;
  telegram_first_name: string | null;
  default_business_id: string | null;
  pending_transaction: ParsedTransaction | null;
  pending_expires_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

