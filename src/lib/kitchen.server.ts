import { useSession, setResponseHeader } from "@tanstack/react-start/server";
export async function kitchenOwner(create = false) {
  const password = process.env["FRIDGE_SESSION_SECRET"];
  if (!password) throw new Error("Личное хранение пока недоступно. Попробуйте позже.");
  setResponseHeader("Cache-Control", "private, no-store");
  const session = await useSession<{ ownerId: string }>({
    password,
    name: "fridgeai-kitchen",
    maxAge: 60 * 60 * 24 * 365,
    cookie: { sameSite: "none", secure: true, httpOnly: true, path: "/" },
  });
  if (!session.data.ownerId && create) await session.update({ ownerId: crypto.randomUUID() });
  if (!session.data.ownerId) throw new Error("Откройте главную страницу, чтобы начать.");
  return session.data.ownerId;
}
export function checkDb(error: { message: string } | null) {
  if (error) {
    console.error("Kitchen storage:", error.message);
    throw new Error("Не удалось сохранить или загрузить данные. Попробуйте ещё раз.");
  }
}
