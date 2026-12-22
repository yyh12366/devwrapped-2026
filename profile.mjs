export const demos = [
  {name:'nova.exe', commits:2847, repos:42, stars:1286, language:'TypeScript'},
  {name:'rustybyte', commits:836, repos:9, stars:14502, language:'Rust'},
  {name:'pixelpanda', commits:518, repos:107, stars:361, language:'Python'}
]
export const validUser = s => /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(s)
export function profile(input) {
  const {name,language} = input
  if (!/^[\p{L}\p{N}_.-]{1,39}$/u.test(name ?? '') ||
      !/^[\p{L}\p{N} .#+_()/-]{1,32}$/u.test(language ?? '') || !language.trim()) throw Error('invalid')
  const result={name,language:language.trim()}
  for(const key of ['commits','repos','stars']){
    if(!/^\d{1,9}$/.test(input[key])) throw Error('invalid')
    result[key]=Number(input[key])
  }
  return result
}

const types = [
  ['The Ghost Coder','隐身程序员','Your best work is apparently classified.','你的代表作大概还在保密期。','#ffad42'],
  ['The Commit Machine','提交永动机','You hit commit like it’s a save button. It is. Sort of.','你把提交当成了保存键。好像也没错。','#ff742e'],
  ['The Star Magnet','摘星高手','Your README has a fan club. Your backlog has a waiting list.','你的 README 有粉丝团，你的待办有候补名单。','#9d82ff'],
  ['The Repo Collector','开坑收藏家','You start a new repo every time a TODO gets personal.','每当一个 TODO 戳中痛处，你就新开一个仓库。','#32dfbc']
]
export function score({commits,stars,repos},zh=false){
  const scores=[0,commits/1000,stars/2500,repos/50]
  const id=scores.indexOf(Math.max(...scores))
  const t=types[id]
  return {id,title:t[+zh],roast:t[2+Number(zh)],color:t[4]}
}
export function encode(data,zh){
  return '#'+new URLSearchParams({v:1,...profile(data),lang:zh?'zh':'en'})
}
export function decode(hash){
  const q=new URLSearchParams(hash.slice(1))
  if(q.get('v')!=='1') throw Error('invalid')
  return {data:profile(Object.fromEntries(q)),zh:q.get('lang')==='zh'}
}

export function parse(name,repos,search){
  if(!Array.isArray(repos) || !Number.isInteger(search?.total_count) || search.incomplete_results) throw Error('partial')
  let stars=0
  const languages=new Map()
  for(const repo of repos){
    if(!Number.isInteger(repo?.stargazers_count) || repo.stargazers_count<0) throw Error('partial')
    stars+=repo.stargazers_count
    if(repo.language) languages.set(repo.language,(languages.get(repo.language)||0)+1)
  }
  const language=[...languages].sort((a,b)=>b[1]-a[1])[0]?.[0] || 'N/A'
  return profile({name,language,commits:search.total_count,stars,repos:repos.length})
}
export async function github(name,signal){
  if(!validUser(name)) throw Error('user')
  async function get(path){
    const r=await fetch('https://api.github.com/'+path,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
    if(!r.ok) throw Error(({403:'limited',429:'limited',404:'missing',422:'missing'})[r.status]||'offline')
    return r.json()
  }
  const query=encodeURIComponent('author:'+name+' author-date:2026-01-01..2026-12-31')
  const [repos,search]=await Promise.all([
    get('users/'+name+'/repos?per_page=100&sort=pushed'),
    get('search/commits?per_page=1&q='+query)
  ])
  return parse(name,repos,search)
}
