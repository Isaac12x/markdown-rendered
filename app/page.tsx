"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Upload, Download, ArrowLeftRight, ArrowUpDown, Printer } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import rehypeRaw from "rehype-raw"
import rehypeHighlight from "rehype-highlight"
import { cn } from "@/lib/utils"

type LayoutPosition = "left" | "right" | "top" | "bottom"

export default function MarkdownEditor() {
  const [markdown, setMarkdown] = useState("# Welcome to Markdown Editor\n\nStart typing or upload a file...")
  const [fileName, setFileName] = useState("document")
  const [position, setPosition] = useState<LayoutPosition>("right")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.name.endsWith(".md")) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const content = event.target?.result as string
        setMarkdown(content)
        setFileName(file.name.replace(".md", ""))
      }
      reader.readAsText(file)
    }
  }

  const handleSave = () => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, -5)
    const newFileName = `${fileName}_modified_${timestamp}.md`
    const blob = new Blob([markdown], { type: "text/markdown" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = newFileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handlePrint = () => {
    window.print()
  }

  const togglePosition = () => {
    const positions: LayoutPosition[] = ["right", "bottom", "left", "top"]
    const currentIndex = positions.indexOf(position)
    const nextIndex = (currentIndex + 1) % positions.length
    setPosition(positions[nextIndex])
  }

  const isHorizontal = position === "left" || position === "right"
  const editorFirst = position === "left" || position === "top"

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mx-auto max-w-7xl space-y-4">
        {/* Header Controls */}
        <div className="flex items-center justify-between gap-4 print:hidden">
          <h1 className="text-2xl font-bold text-foreground">Markdown Editor</h1>
          <div className="flex items-center gap-2">
            <input ref={fileInputRef} type="file" accept=".md" onChange={handleFileUpload} className="hidden" />
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload className="mr-2 h-4 w-4" />
              Upload
            </Button>
            <Button variant="outline" size="sm" onClick={togglePosition}>
              {isHorizontal ? <ArrowLeftRight className="mr-2 h-4 w-4" /> : <ArrowUpDown className="mr-2 h-4 w-4" />}
              Layout: {position}
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="mr-2 h-4 w-4" />
              Print
            </Button>
            <Button size="sm" onClick={handleSave}>
              <Download className="mr-2 h-4 w-4" />
              Save
            </Button>
          </div>
        </div>

        {/* Editor and Preview */}
        <div
          className={cn(
            "flex gap-4",
            isHorizontal ? "h-[calc(100vh-12rem)]" : "h-[600px]",
            position === "left" && "flex-row",
            position === "right" && "flex-row-reverse",
            position === "top" && "flex-col",
            position === "bottom" && "flex-col-reverse",
          )}
        >
          {/* Editor */}
          <Card className="flex-1 print:hidden flex flex-col overflow-hidden">
            <div className="p-4 border-b">
              <h2 className="text-sm font-semibold text-muted-foreground">Editor</h2>
            </div>
            <div className="flex-1 overflow-hidden p-4">
              <Textarea
                value={markdown}
                onChange={(e) => setMarkdown(e.target.value)}
                className="h-full w-full resize-none font-mono text-sm border-0 focus-visible:ring-0 p-0"
                placeholder="Write your markdown here..."
              />
            </div>
          </Card>

          {/* Preview */}
          <Card ref={previewRef} className="flex-1 print:border-0 print:shadow-none flex flex-col overflow-hidden">
            <div className="p-4 border-b print:hidden">
              <h2 className="text-sm font-semibold text-muted-foreground">Preview</h2>
            </div>
            <div className="prose prose-sm dark:prose-invert max-w-none overflow-auto print:prose-base flex-1 p-4 print:p-0">
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, rehypeHighlight]}>
                {markdown}
              </ReactMarkdown>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
