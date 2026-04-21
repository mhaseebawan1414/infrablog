import { createHighlighter } from 'shiki'
let hl: Awaited<ReturnType<typeof createHighlighter>> | null = null
export async function getHighlighter() {
  if (!hl) hl = await createHighlighter({
    themes: ['github-dark', 'github-light'],
    langs: ['typescript','javascript','bash','json','css','html','python'],
  })
  return hl
}
