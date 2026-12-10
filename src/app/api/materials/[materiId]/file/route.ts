import { get } from "@vercel/blob"
import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { isBlobUrl } from "@/modules/materials/file-url"
import {
  findMaterialForLecturer,
  findMaterialForStudent,
} from "@/modules/materials/repository"
import { getUserProfile } from "@/modules/users/repository"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ materiId: string }> },
) {
  const session = await getSession()
  if (!session) return new Response("Unauthorized", { status: 401 })
  if (session.role !== "dosen" && session.role !== "mahasiswa") {
    return new Response("Forbidden", { status: 403 })
  }

  const { materiId: rawMateriId } = await params
  const materiId = Number(rawMateriId)
  if (!Number.isInteger(materiId) || materiId <= 0) {
    return new Response("Invalid material id", { status: 400 })
  }

  const user = await getUserProfile(session.userId)
  if (!user) return new Response("Forbidden", { status: 403 })

  const material =
    user.role === "dosen" && user.profile
      ? await findMaterialForLecturer(materiId, user.profile.id)
      : user.role === "mahasiswa" && user.profile
        ? await findMaterialForStudent(materiId, user.profile.idProgramStudi)
        : null

  if (!material) return new Response("Not found", { status: 404 })

  if (!isBlobUrl(material.fileUrl)) {
    return NextResponse.redirect(material.fileUrl)
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (!token) return new Response("Blob not configured", { status: 500 })

  try {
    const file = await get(material.fileUrl, { access: "private", token })
    if (!file) return new Response("Not found", { status: 404 })
    if (file.statusCode !== 200 || !file.stream) {
      return new Response(null, {
        status: file.statusCode === 304 ? 304 : 404,
      })
    }

    const headers = new Headers()
    headers.set("Content-Type", file.blob.contentType ?? "application/octet-stream")
    headers.set("Content-Disposition", file.blob.contentDisposition)
    headers.set("Cache-Control", "private, no-store")

    return new Response(file.stream, { headers })
  } catch (error) {
    console.error("[materials.file]", error)
    return new Response("Failed to load material", { status: 502 })
  }
}
