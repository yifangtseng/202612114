module.exports = async function handler(req,res) {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
  if (!url || !token) return res.status(503).end()
  async function redis(command) {
    const reply = await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command)})
    const data = await reply.json()
    if (!reply.ok || data.error) throw Error('Database unavailable')
    return data.result
  }
  res.setHeader('Cache-Control','no-store')
  try {
    if (req.method === 'POST') {
      let body
      try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body } catch { return res.status(400).end() }
      const uuid = /^[a-f0-9-]{36}$/i
      if (!body || !uuid.test(body.id) || !uuid.test(body.visit) || !Number.isInteger(body.seconds) || body.seconds < 0 || body.seconds > 604800) return res.status(400).end()
      await redis(['EVAL',"redis.call('SADD',KEYS[1],ARGV[1]); local old=tonumber(redis.call('HGET',KEYS[2],ARGV[2]) or '-1'); local n=tonumber(ARGV[3]); if n>old then redis.call('HSET',KEYS[2],ARGV[2],n); redis.call('INCRBY',KEYS[3],n-math.max(old,0)); end; return 1",3,'campus:users','campus:views','campus:seconds',body.id,body.visit,body.seconds])
      return res.status(204).end()
    }
    if (req.method !== 'GET') return res.status(405).end()
    const [users,views,total] = await Promise.all([redis(['SCARD','campus:users']),redis(['HLEN','campus:views']),redis(['GET','campus:seconds'])])
    return res.json({users,views,average:views ? Math.round(Number(total)/views) : 0})
  } catch { return res.status(503).end() }
}
