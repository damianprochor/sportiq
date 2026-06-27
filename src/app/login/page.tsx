'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [role, setRole] = useState<'player' | 'coach' | 'federation'>('player')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        router.push('/dashboard')
      } else {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { name, role } }
        })
        if (error) throw error
        router.push('/dashboard')
      }
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)', padding:'20px' }}>
      <div style={{ width:'100%', maxWidth:'420px' }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:'32px' }}>
          <div style={{ fontSize:'36px', fontWeight:900, letterSpacing:'-1px', marginBottom:'8px' }}>
            <span style={{ color:'var(--text)' }}>Sport</span>
            <span style={{ color:'var(--gold)' }}>IQ</span>
          </div>
          <div style={{ fontSize:'13px', color:'var(--text2)' }}>Plataforma de desarrollo deportivo formativo</div>
          <div style={{ height:'2px', background:'linear-gradient(90deg,var(--gold3),var(--gold),var(--gold3))', marginTop:'16px', borderRadius:'1px' }}/>
        </div>

        {/* Card */}
        <div className="card">
          {/* Mode toggle */}
          <div style={{ display:'flex', background:'var(--bg3)', borderRadius:'8px', padding:'4px', marginBottom:'20px', border:'1px solid var(--border)' }}>
            {(['login','register'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)} style={{
                flex:1, padding:'8px', borderRadius:'6px', border:'none', cursor:'pointer',
                background: mode===m ? 'var(--gold)' : 'transparent',
                color: mode===m ? '#000' : 'var(--text2)',
                fontWeight:700, fontSize:'13px', fontFamily:'inherit', transition:'all .2s'
              }}>
                {m === 'login' ? 'Iniciar sesión' : 'Registrarse'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
            {mode === 'register' && (
              <>
                <div>
                  <label style={{ fontSize:'11px', fontWeight:700, color:'var(--gold3)', letterSpacing:'1px', textTransform:'uppercase', display:'block', marginBottom:'6px' }}>Nombre completo</label>
                  <input value={name} onChange={e => setName(e.target.value)} required placeholder="Tu nombre" style={{
                    width:'100%', padding:'10px 12px', background:'var(--bg3)', border:'1px solid var(--border)',
                    borderRadius:'8px', color:'var(--text)', fontSize:'14px', fontFamily:'inherit', outline:'none'
                  }}/>
                </div>
                <div>
                  <label style={{ fontSize:'11px', fontWeight:700, color:'var(--gold3)', letterSpacing:'1px', textTransform:'uppercase', display:'block', marginBottom:'6px' }}>Rol</label>
                  <select value={role} onChange={e => setRole(e.target.value as any)} style={{
                    width:'100%', padding:'10px 12px', background:'var(--bg3)', border:'1px solid var(--border)',
                    borderRadius:'8px', color:'var(--text)', fontSize:'14px', fontFamily:'inherit', outline:'none', cursor:'pointer'
                  }}>
                    <option value="player">👤 Jugador</option>
                    <option value="coach">🏀 Entrenador</option>
                    <option value="federation">🏛️ Federación</option>
                  </select>
                </div>
              </>
            )}
            <div>
              <label style={{ fontSize:'11px', fontWeight:700, color:'var(--gold3)', letterSpacing:'1px', textTransform:'uppercase', display:'block', marginBottom:'6px' }}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="tu@email.com" style={{
                width:'100%', padding:'10px 12px', background:'var(--bg3)', border:'1px solid var(--border)',
                borderRadius:'8px', color:'var(--text)', fontSize:'14px', fontFamily:'inherit', outline:'none'
              }}/>
            </div>
            <div>
              <label style={{ fontSize:'11px', fontWeight:700, color:'var(--gold3)', letterSpacing:'1px', textTransform:'uppercase', display:'block', marginBottom:'6px' }}>Contraseña</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="••••••••" style={{
                width:'100%', padding:'10px 12px', background:'var(--bg3)', border:'1px solid var(--border)',
                borderRadius:'8px', color:'var(--text)', fontSize:'14px', fontFamily:'inherit', outline:'none'
              }}/>
            </div>
            {error && <div style={{ padding:'10px 12px', background:'#2e0d0d', border:'1px solid var(--red)', borderRadius:'8px', fontSize:'13px', color:'var(--red)' }}>{error}</div>}
            <button type="submit" disabled={loading} className="btn-gold" style={{ marginTop:'4px' }}>
              {loading ? 'Cargando...' : mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
            </button>
          </form>
        </div>

        <div style={{ textAlign:'center', marginTop:'20px', fontSize:'12px', color:'var(--text3)' }}>
          La primera plataforma de desarrollo deportivo con IA para clubes formativos de Latinoamérica
        </div>
      </div>
    </div>
  )
}
