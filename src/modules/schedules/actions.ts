"use server"

import { revalidatePath } from "next/cache"
import type { ZodError } from "zod"
import { requireRole } from "@/lib/auth"
import {
  cancelScheduleSchema,
  createScheduleSchema,
  updateScheduleSchema,
} from "./schema"
import {
  cancelScheduleService,
  createScheduleService,
  updateScheduleService,
} from "./service"
import type {
  CancelScheduleInput,
  CreateScheduleInput,
  ScheduleMutationField,
  ScheduleMutationResult,
  UpdateScheduleInput,
} from "./types"

const SCHEDULES_PATH = "/dashboard/schedule"

function invalidInput(error: ZodError): ScheduleMutationResult {
  return {
    ok: false,
    error: "invalid_input",
    fieldErrors: error.flatten().fieldErrors as Partial<
      Record<ScheduleMutationField, string[]>
    >,
  }
}

function serverError(): ScheduleMutationResult {
  return { ok: false, error: "server_error" }
}

export async function createSchedule(
  input: CreateScheduleInput,
): Promise<ScheduleMutationResult> {
  await requireRole(["admin"])

  const parsed = createScheduleSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)

  try {
    const result = await createScheduleService(parsed.data)
    if (result.ok) revalidatePath(SCHEDULES_PATH)
    return result
  } catch {
    return serverError()
  }
}

export async function updateSchedule(
  id: number,
  input: UpdateScheduleInput,
): Promise<ScheduleMutationResult> {
  await requireRole(["admin"])

  const parsed = updateScheduleSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)

  try {
    const result = await updateScheduleService(id, parsed.data)
    if (result.ok) revalidatePath(SCHEDULES_PATH)
    return result
  } catch {
    return serverError()
  }
}

export async function cancelSchedule(
  input: CancelScheduleInput,
): Promise<ScheduleMutationResult> {
  await requireRole(["admin"])

  const parsed = cancelScheduleSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)

  try {
    const result = await cancelScheduleService(parsed.data.scheduleId)
    if (result.ok) revalidatePath(SCHEDULES_PATH)
    return result
  } catch {
    return serverError()
  }
}
