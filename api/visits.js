const aggregate = `
local old = tonumber(redis.call('HGET', KEYS[2], ARGV[2]) or '-1')
local seconds = tonumber(ARGV[3])
if old < 0 then
  redis.call('SADD', KEYS[1], ARGV[1])
  redis.call('HINCRBY', KEYS[4], ARGV[4], 1)
  redis.call('SADD', KEYS[5], ARGV[1])
end
if seconds > old then
  redis.call('HSET', KEYS[2], ARGV[2], seconds)
  redis.call('INCRBY', KEYS[3], seconds - math.max(old, 0))
end
return 1`
module.exports = async function handler(req, res) {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
  res.setHeader('Cache-Control', 'no-store')
  if (!url || !token) return res.status(503).end()
  async function redis(command) {
    const reply = await fetch(url, { method:'POST', headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'}, body:JSON.stringify(command) })
    const data = await reply.json()
    if (!reply.ok || data.error) throw Error('Database unavailable')
    return data.result
  }
  try {
    if (req.method === 'POST') {
      let body
      try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body } catch { return res.status(400).end() }
      const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i
      if (!body || !uuid.test(body.id) || !uuid.test(body.visit) || !Number.isSafeInteger(body.seconds) || body.seconds < 0 || body.seconds > 604800) return res.status(400).end()
      const date = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei'}).format(new Date())
      await redis(['EVAL', aggregate, 5, 'campus:users','campus:views','campus:seconds','campus:days','campus:daily:'+date,body.id,body.visit,body.seconds,date])
      return res.status(204).end()
    }
    if (req.method !== 'GET') return res.status(405).end()
    const [users,views,total,counts] = await Promise.all([redis(['SCARD','campus:users']),redis(['HLEN','campus:views']),redis(['GET','campus:seconds']),redis(['HGETALL','campus:days'])])
    const rows = []
    for (let i=0;i<counts.length;i+=2) rows.push({date:counts[i],views:Number(counts[i+1])})
    const days = rows.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,30)
    await Promise.all(days.map(async row=>{row.users=await redis(['SCARD','campus:daily:'+row.date])}))
    return res.json({users,views,average:views ? Math.round(Number(total)/views) : 0,days})
  } catch { return res.status(503).end() }
}
