"use server";

import { db } from "@/db";
import { notifications } from "@/db/schema/schema";
import { eq, and, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";

// Get notifications for user
export async function getNotifications(userId: string) {
  const data = await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(20);
  return data;
}

// Get unread count
export async function getUnreadCount(userId: string) {
  const data = await db
    .select()
    .from(notifications)
    .where(
      and(eq(notifications.userId, userId), eq(notifications.isRead, false))
    );
  return data.length;
}

// Mark notification as read
export async function markAsRead(notificationId: string) {
  await db
    .update(notifications)
    .set({ isRead: true })
    .where(eq(notifications.id, notificationId));
  revalidatePath("/");
}

// Mark all as read
export async function markAllAsRead(userId: string) {
  await db
    .update(notifications)
    .set({ isRead: true })
    .where(eq(notifications.userId, userId));
  revalidatePath("/");
}

// Create notification
export async function createNotification(data: {
  userId: string;
  title: string;
  message: string;
  type: "info" | "warning" | "danger";
  referenceType?: string;
  referenceId?: string;
}) {
  const id = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  await db.insert(notifications).values({
    id,
    ...data,
  });
  return id;
}

// Create warning notification for wali santri (when poin < 50)
export async function createPoinWarningNotification(
  waliSantriUserId: string,
  santriName: string,
  currentPoin: number
) {
  let title: string;
  let message: string;
  let type: "warning" | "danger";

  if (currentPoin <= 0) {
    title = "PERINGATAN KERAS: Poin Ananda Habis!";
    message = `Poin kesantrian ${santriName} telah mencapai 0. Ananda akan menjalani sidang pembinaan.`;
    type = "danger";
  } else if (currentPoin < 50) {
    title = "Peringatan: Poin Ananda Menurun";
    message = `Poin kesantrian ${santriName} saat ini ${currentPoin}. Mohon perhatian untuk pembinaan.`;
    type = "warning";
  } else {
    return null;
  }

  return createNotification({
    userId: waliSantriUserId,
    title,
    message,
    type,
    referenceType: "poin_warning",
  });
}
