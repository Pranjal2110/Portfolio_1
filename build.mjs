import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { content, tour } from './dist/content.js'

const template = (await readFile('dist/index.html', 'utf8')).replace(/<title>.*?<\/title>/, '<title>Pranjal — Portfolio</title>')
const esc = value => value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const pages = [
  ['portfolio','Selected work','Pranjal’s repositories and contributions from GitHub.'],
  ...content.projects.map(p => ['portfolio/'+p.slug,p.title,p.summary]),
  ['world',content.name+'’s World','An interactive voxel house and room directory.'],
  ...tour.filter(stop=>stop.slug).map(stop => ['world/'+stop.slug,stop.title,stop.notes.join(' ')])
]

for (const [route,title,description] of pages) {
  const label = esc(title+' — '+content.name)
  const html = template
    .replace(/<title>.*?<\/title>/, '<title>'+label+'</title>')
    .replace(/(property="og:title" content=")[^"]*/, '$1'+label)
    .replace(/((?:name="description"|property="og:description") content=")[^"]*/g, '$1'+esc(description))
  await mkdir('dist/'+route,{recursive:true})
  await writeFile('dist/'+route+'/index.html',html)
}
await writeFile('dist/404.html',template)
