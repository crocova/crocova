import { randomBytes } from "crypto"

import { uploadTestFile } from "../utils/test-s3"

export interface TestResumeFile {
  content: Buffer
  contentType: string
  fileName: string
}

export function createTestPdfContent(): Buffer {
  // Create a minimal valid PDF structure
  const pdfContent = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>
endobj
xref
0 4
0000000000 65535 f
0000000009 00000 n
0000000058 00000 n
0000000115 00000 n
trailer
<< /Size 4 /Root 1 0 R >>
startxref
198
%%EOF`
  return Buffer.from(pdfContent)
}

export function createTestResumeFile(type: "pdf" | "doc" | "docx" = "pdf"): TestResumeFile {
  const contentTypes: Record<string, string> = {
    pdf: "application/pdf",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  }

  const extensions: Record<string, string> = {
    pdf: "pdf",
    doc: "doc",
    docx: "docx",
  }

  const uniqueSuffix = randomBytes(8).toString("hex")

  return {
    content: type === "pdf" ? createTestPdfContent() : Buffer.from("Test document content"),
    contentType: contentTypes[type],
    fileName: `test-resume-${uniqueSuffix}.${extensions[type]}`,
  }
}

export interface UploadedTestResume {
  key: string
  fileName: string
  contentType: string
  fileSize: number
}

export async function uploadTestResume(
  jobPostingId: string,
  type: "pdf" | "doc" | "docx" = "pdf"
): Promise<UploadedTestResume> {
  const resume = createTestResumeFile(type)
  const uniqueId = randomBytes(16).toString("hex")
  const sanitizedFileName = resume.fileName.replace(/[^a-zA-Z0-9.-]/g, "_")
  const key = `resumes/${jobPostingId}/${uniqueId}/${sanitizedFileName}`

  await uploadTestFile(key, resume.content, resume.contentType)

  return {
    key,
    fileName: resume.fileName,
    contentType: resume.contentType,
    fileSize: resume.content.length,
  }
}

export function createLargeTestFile(sizeInMB: number): Buffer {
  // Create a buffer of the specified size
  const sizeInBytes = sizeInMB * 1024 * 1024
  return Buffer.alloc(sizeInBytes, "x")
}
