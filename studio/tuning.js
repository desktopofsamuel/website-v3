const controls = {
  columns: ['Facets across', 9, 90, 3, 30],
  jitter: ['Irregularity', 0, 90, 1, 0],
  levels: ['Color steps', 2, 40, 1, 4],
  softness: ['Softness', 0, 5, .05, 3.45],
  warmth: ['Warmth', -100, 100, 1, -12],
  strength: ['Effect %', 0, 100, 1, 100]
}
const shapes = ['Triangles','Squares','Diamonds','Hexagons']
const defaults = Object.fromEntries(Object.entries(controls).map(([k,v]) => [k,v[4]]))
defaults.shape='Squares'
export function createTuning(key, preset=defaults) {
  const settings = {...preset}
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (shapes.includes(saved?.shape)) settings.shape=saved.shape
    for (const [k,[,lo,hi,step]] of Object.entries(controls)) {
      const n = saved?.[k]
      if (Number.isFinite(n) && n >= lo && n <= hi && Math.abs((n-lo)/step-Math.round((n-lo)/step)) < .0001) settings[k]=n
    }
  } catch {}
  const uniforms = Object.fromEntries(Object.keys(controls).map(k => [k,{value:settings[k]}]))
  uniforms.tileShape={value:shapes.indexOf(settings.shape)}
  return {key,settings,uniforms,preset}
}
export function setupTuning(root,initial,rebuild) {
  let active=initial
  let {key,settings,uniforms}=active
  const inputs = {}
  const copy = root.querySelector('#copy')
  const fallback = root.querySelector('#values')
  const shape=root.querySelector('#shape')
  for(const name of shapes) shape.add(new Option(name,name))
  shape.value=settings.shape
  shape.onchange=()=>{
    settings.shape=shape.value
    refresh(true)
  }
  function refresh(geometry,persist=true) {
    shape.value=settings.shape
    uniforms.tileShape.value=shapes.indexOf(settings.shape)
    for (const [k,input] of Object.entries(inputs)) {
      input.value=settings[k]
      input.nextElementSibling.value=settings[k]
      uniforms[k].value=settings[k]
    }
    if (geometry) rebuild(active)
    fallback.hidden=true
    copy.textContent='Copy settings'
    if (!persist) return
    try { localStorage.setItem(key,JSON.stringify(settings)) } catch {}
  }
  for (const [k,[title,min,max,step]] of Object.entries(controls)) {
    const label=document.createElement('label')
    label.textContent=title
    const input=inputs[k]=document.createElement('input')
    Object.assign(input,{type:'range',min,max,step,value:settings[k]})
    const output=document.createElement('output')
    output.value=settings[k]
    label.append(input,output)
    root.querySelector('#ranges').append(label)
    input.oninput=()=>{
      settings[k]=input.valueAsNumber
      refresh(settings.shape==='Triangles' && (k==='columns'||k==='jitter'))
    }
  }
  root.querySelector('#reset').onclick=()=>{Object.assign(settings,active.preset);refresh(true)}
  copy.onclick=async()=>{
    const json=JSON.stringify(settings)
    try { await navigator.clipboard.writeText(json);copy.textContent='Copied' }
    catch { fallback.hidden=false;fallback.value=json;fallback.select() }
  }
  return (profile,title)=>{
    active=profile
    ;({key,settings,uniforms}=active)
    root.querySelector('#tuning summary').textContent=title
    refresh(false,false)
  }
}
