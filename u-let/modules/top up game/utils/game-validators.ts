import { GameAccountFieldItem, GameCode } from "../types";

export const GAME_ACCOUNT_RULES: Record<
  GameCode,
  Record<
    string,
    {
      regex: RegExp;
      requiredMessage: string;
      invalidMessage: string;
    }
  >
> = {
  mlbb: {
    userId: {
      regex: /^\d{6,12}$/,
      requiredMessage: "User ID wajib diisi.",
      invalidMessage: "User ID harus 6-12 digit angka.",
    },
    zoneId: {
      regex: /^\d{3,6}$/,
      requiredMessage: "Zone ID wajib diisi.",
      invalidMessage: "Zone ID harus 3-6 digit angka.",
    },
  },
  pubgm: {
    characterId: {
      regex: /^\d{6,12}$/,
      requiredMessage: "Character ID wajib diisi.",
      invalidMessage: "Character ID harus 6-12 digit angka.",
    },
    region: {
      regex: /^.+$/,
      requiredMessage: "Pilih region akun PUBG MOBILE.",
      invalidMessage: "Region akun PUBG MOBILE tidak valid.",
    },
  },
  freefire: {
    playerId: {
      regex: /^\d{8,12}$/,
      requiredMessage: "Player ID wajib diisi.",
      invalidMessage: "Player ID harus 8-12 digit angka.",
    },
  },
  genshin: {
    uid: {
      regex: /^\d{9}$/,
      requiredMessage: "UID wajib diisi.",
      invalidMessage: "UID harus tepat 9 digit angka.",
    },
    server: {
      regex: /^.+$/,
      requiredMessage: "Pilih server Genshin Impact.",
      invalidMessage: "Server Genshin Impact tidak valid.",
    },
  },
  roblox: {
    username: {
      regex: /^[A-Za-z0-9_]{3,20}$/,
      requiredMessage: "Username Roblox wajib diisi.",
      invalidMessage: "Username harus 3-20 karakter huruf, angka, atau underscore.",
    },
  },
  valorant: {
    riotId: {
      regex: /^[^#]{3,16}#[A-Za-z0-9]{3,5}$/,
      requiredMessage: "Riot ID wajib diisi.",
      invalidMessage: "Gunakan format Nama#Tag (Nama 3-16 karakter, Tag 3-5 alfanumerik).",
    },
    region: {
      regex: /^.+$/,
      requiredMessage: "Pilih region akun VALORANT.",
      invalidMessage: "Region akun VALORANT tidak valid.",
    },
  },
};

export function sanitizeFieldValue(
  raw: string,
  inputType: "NUMERIC" | "TEXT" | "SELECT"
): string {
  if (inputType === "NUMERIC") {
    return raw.replace(/\D/g, "");
  }
  return raw;
}

export function validateGameAccountField(
  gameCode: GameCode,
  field: GameAccountFieldItem,
  rawValue: string
): string | null {
  const value = field.inputType === "TEXT" ? rawValue.trim() : rawValue.trim();
  const rule = GAME_ACCOUNT_RULES[gameCode]?.[field.key];

  if (!value) {
    return rule?.requiredMessage || `${field.label} wajib diisi.`;
  }

  if (field.inputType === "SELECT" && field.options.length > 0) {
    const allowed = field.options.some((opt) => opt.value === value);
    if (!allowed) {
      return rule?.invalidMessage || `${field.label} tidak valid.`;
    }
    return null;
  }

  if (rule && !rule.regex.test(value)) {
    return rule.invalidMessage;
  }

  if (field.validationPattern) {
    const dynamicRegex = new RegExp(field.validationPattern);
    if (!dynamicRegex.test(value)) {
      return rule?.invalidMessage || `Format ${field.label} tidak sesuai.`;
    }
  }

  return null;
}

export function validateAllGameFields(
  gameCode: GameCode,
  fields: GameAccountFieldItem[],
  values: Record<string, string>
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const err = validateGameAccountField(gameCode, field, values[field.key] ?? "");
    if (err) {
      errors[field.key] = err;
    }
  }
  return errors;
}

export function formatRupiah(amount: number): string {
  return `Rp${Math.round(amount).toLocaleString("id-ID")}`;
}

export function formatWibDateTime(dateInput: Date | string): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime()) || date.getTime() === 0) {
    return "-";
  }
  const datePart = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);

  const timePart = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  })
    .format(date)
    .replace(".", ":");

  return `${datePart}, ${timePart} WIB`;
}
