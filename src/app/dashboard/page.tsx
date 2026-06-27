'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const [activeRole, setActiveRole] = useState<'player'|'coach'|'federation'>('player')
  const router = useRouter()

  useEffect(() => {
    async function load() {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (prof) { setProfile(prof); setActiveRole(prof.role) }
      setLoading(false)
    }
    load()
  }, [])

  async function signOut() {
    const { createClient } = await import('@/lib/supabase/client')
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ fontSize:'32px', fontWeight:900, color:'var(--gold)', marginBottom:'12px' }}>SportIQ</div>
        <div style={{ fontSize:'13px', color:'var(--text2)' }}>Cargando...</div>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', maxWidth:'1200px', margin:'0 auto' }}>
      <div className="gold-line"/>
      <nav style={{ background:'var(--bg2)', borderBottom:'1px solid var(--border)', padding:'0 20px', display:'flex', alignItems:'center', justifyContent:'space-between', height:'56px' }}>
        <div style={{ fontSize:'20px', fontWeight:900 }}>
          <span style={{ color:'var(--text)' }}>Sport</span><span style={{ color:'var(--gold)' }}>IQ</span>
        </div>
        <div style={{ display:'flex', gap:'4px', background:'var(--bg3)', borderRadius:'8px', padding:'4px', border:'1px solid var(--border)' }}>
          {(['player','coach','federation'] as const).map(r => (
            <button key={r} onClick={() => setActiveRole(r)} style={{
              padding:'6px 14px', borderRadius:'6px', border:'none', cursor:'pointer', fontSize:'12px', fontWeight:600,
              background: activeRole===r ? 'var(--gold)' : 'transparent',
              color: activeRole===r ? '#000' : 'var(--text2)', fontFamily:'inherit', transition:'all .2s', whiteSpace:'nowrap'
            }}>
              {r==='player'?'👤 Jugador':r==='coach'?'🏀 Entrenador':'🏛️ Federación'}
            </button>
          ))}
        </div>
        <button onClick={signOut} style={{ padding:'6px 12px', background:'transparent', color:'var(--text3)', border:'1px solid var(--border)', borderRadius:'6px', cursor:'pointer', fontSize:'12px', fontFamily:'inherit' }}>Salir</button>
      </nav>
      <div style={{ flex:1, overflowY:'auto', padding:'20px' }}>
        <div className="card" style={{ marginBottom:'20px', borderLeft:'3px solid var(--gold)' }}>
          <div style={{ fontSize:'18px', fontWeight:700, color:'var(--text)', marginBottom:'4px' }}>Bienvenido, {profile?.name || 'Usuario'} 👋</div>
          <div style={{ fontSize:'13px', color:'var(--text2)' }}>Rol: <span style={{ color:'var(--gold)', fontWeight:600 }}>{activeRole==='player'?'Jugador':activeRole==='coach'?'Entrenador':'Federación'}</span></div>
        </div>
        <div className="card">
          <div className="shdr">Estado del proyecto</div>
          <div style={{ fontSize:'13px', color:'var(--text2)', lineHeight:1.8 }}>
            ✅ Autenticación funcionando<br/>
            ✅ Base de datos configurada<br/>
            ✅ Roles: Jugador / Entrenador / Federación<br/>
            🚧 Módulos en construcción — Semana 1 de 4<br/>
          </div>
          <div style={{ marginTop:'16px', padding:'12px', background:'var(--gold-dim)', borderRadius:'8px', border:'1px solid var(--gold3)', fontSize:'13px', color:'var(--gold)' }}>
            💡 Siguiente paso: conectá tu cuenta de Supabase para activar todos los módulos
          </div>
        </div>
      </div>
    </div>
  )
}
